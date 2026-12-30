#!/usr/bin/env node
/*
 * Motor City Tow & Recovery - website server with admin panel.
 * No outside packages: runs on plain Node.js 18 or newer.
 *
 *   node server/set-password.js      # once, to set the admin password
 *   node server/server.js            # serves the site on PORT (default 3000)
 *
 * Site:   /            Admin: /admin
 * Content edited in the admin panel is kept in data/content.json,
 * uploaded photos in assets/img/uploads/.
 */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, "data"));
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const AUTH_FILE = path.join(DATA_DIR, "admin.json");
const UPLOAD_DIR = path.join(ROOT, "assets", "img", "uploads");
const PORT = parseInt(process.env.PORT || "3000", 10);
const HOST = process.env.HOST || "127.0.0.1";
const SECURE_COOKIE = process.env.SECURE_COOKIE !== "0"; // set SECURE_COOKIE=0 only for local testing over http
const SESSION_HOURS = 12;
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;

const IMAGE_SLOTS = ["hero", "about", "strip1", "strip2", "strip3", "jumpStart", "tireChange", "lockout", "fuelDelivery"];
const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8"
};
// Only these paths are public. Everything else (server/, data/, .git/ ...) is never served.
const PUBLIC_FILES = new Set(["/index.html", "/robots.txt", "/sitemap.xml"]);
const PUBLIC_DIRS = ["/assets/"];

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- content ----------
function defaultContent() {
  // Seed from the static config file so both versions start identical.
  const src = fs.readFileSync(path.join(ROOT, "assets", "js", "config.js"), "utf8");
  const sandbox = { window: {} };
  new Function("window", src)(sandbox.window);
  const cfg = sandbox.window.SITE_CONFIG || {};
  cfg.services = readDefaultServices();
  cfg.hours = [
    { label: "Monday – Friday", value: "Open 24 hours" },
    { label: "Saturday – Sunday", value: "Open 24 hours" },
    { label: "Holidays", value: "Open 24 hours" }
  ];
  cfg.images = {};
  return cfg;
}
function readDefaultServices() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const list = [];
  for (let i = 0; i < 50; i++) {
    const t = html.match(new RegExp('data-svc-title="' + i + '">([^<]*)<'));
    const d = html.match(new RegExp('data-svc-text="' + i + '">([^<]*)<'));
    if (!t) break;
    list.push({ title: decode(t[1]), text: d ? decode(d[1]) : "" });
  }
  return list;
}
function decode(s) {
  return s.replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&ndash;/g, "–").replace(/&quot;/g, '"');
}
function loadContent() {
  try { return JSON.parse(fs.readFileSync(CONTENT_FILE, "utf8")); }
  catch (e) { const c = defaultContent(); saveContent(c); return c; }
}
function saveContent(c) {
  const tmp = CONTENT_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(c, null, 2));
  fs.renameSync(tmp, CONTENT_FILE);
}

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
function cleanContent(input, current) {
  const c = Object.assign({}, current);
  const fields = { businessName: 80, legalName: 100, slogan: 120, phoneDisplay: 40, email: 120, hoursShort: 60, hoursLong: 160, mapQuery: 200 };
  for (const k of Object.keys(fields)) if (k in input) c[k] = str(input[k], fields[k]);
  if ("phoneLink" in input) c.phoneLink = "+" + String(input.phoneLink || "").replace(/\D/g, "").slice(0, 15);
  if ("whatsappNumber" in input) c.whatsappNumber = String(input.whatsappNumber || "").replace(/\D/g, "").slice(0, 15);
  if (input.address && typeof input.address === "object") {
    c.address = {
      street: str(input.address.street, 120), city: str(input.address.city, 60),
      region: str(input.address.region, 20), postalCode: str(input.address.postalCode, 12), country: "US"
    };
  }
  if (Array.isArray(input.serviceArea)) c.serviceArea = input.serviceArea.map((a) => str(a, 60)).filter(Boolean).slice(0, 12);
  if (Array.isArray(input.services)) {
    c.services = (current.services || []).map((old, i) => {
      const n = input.services[i] || {};
      return { title: str(n.title, 60) || old.title, text: str(n.text, 300) || old.text };
    });
  }
  if (Array.isArray(input.hours)) {
    c.hours = (current.hours || []).map((old, i) => {
      const n = input.hours[i] || {};
      return { label: str(n.label, 40) || old.label, value: str(n.value, 40) || old.value };
    });
  }
  return c;
}

// ---------- auth ----------
function loadAuth() {
  try { return JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")); } catch (e) { return null; }
}
function sessionSecret() {
  const auth = loadAuth();
  return (auth && auth.secret) || process.env.SESSION_SECRET || "";
}
function sign(value) {
  return crypto.createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}
function makeSession() {
  const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
  const payload = exp + "." + crypto.randomBytes(12).toString("base64url");
  return payload + "." + sign(payload);
}
function validSession(req) {
  const m = (req.headers.cookie || "").match(/(?:^|;\s*)mct_admin=([^;]+)/);
  if (!m || !sessionSecret()) return false;
  const parts = m[1].split(".");
  if (parts.length !== 3) return false;
  const payload = parts[0] + "." + parts[1];
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(parts[2]);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return false;
  return Number(parts[0]) > Date.now();
}
function checkPassword(password) {
  const auth = loadAuth();
  if (!auth || !auth.hash || typeof password !== "string") return false;
  const hash = crypto.scryptSync(password, Buffer.from(auth.salt, "hex"), 64);
  const stored = Buffer.from(auth.hash, "hex");
  return stored.length === hash.length && crypto.timingSafeEqual(stored, hash);
}
const attempts = new Map(); // ip -> {count, until}
function tooManyAttempts(ip) {
  const a = attempts.get(ip);
  return a && a.until > Date.now() && a.count >= 5;
}
function noteFailure(ip) {
  const a = attempts.get(ip) || { count: 0, until: 0 };
  if (a.until < Date.now()) { a.count = 0; }
  a.count += 1; a.until = Date.now() + 15 * 60 * 1000;
  attempts.set(ip, a);
}

// ---------- helpers ----------
function send(res, status, body, headers) {
  res.writeHead(status, Object.assign({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN"
  }, headers || {}));
  res.end(body);
}
function json(res, status, obj, headers) {
  send(res, status, JSON.stringify(obj), Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, headers || {}));
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(new Error("too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
// Admin API calls must come from our own admin page (blocks cross-site form posts).
function sameOriginApi(req) {
  return req.headers["x-requested-with"] === "mct-admin" &&
    String(req.headers["content-type"] || "").startsWith("application/json");
}
function clientIp(req) {
  return (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "";
}
function serveFile(res, filePath, cache) {
  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, "Not found", { "Content-Type": "text/plain" });
    const type = MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": type, "Content-Length": st.size,
      "Cache-Control": cache || "public, max-age=3600", "X-Content-Type-Options": "nosniff"
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

// ---------- routes ----------
async function handle(req, res) {
  const url = new URL(req.url, "http://localhost");
  let p = decodeURIComponent(url.pathname);

  // Live settings for the public site
  if (p === "/assets/js/config.js") {
    const body = "window.SITE_CONFIG = " + JSON.stringify(loadContent()).replace(/</g, "\\u003c") + ";\n";
    return send(res, 200, body, { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-cache" });
  }

  if (p === "/admin" || p === "/admin/") {
    return serveFile(res, path.join(__dirname, "admin.html"), "no-store");
  }

  if (p.startsWith("/admin/api/")) {
    const ip = clientIp(req);
    if (p === "/admin/api/session" && req.method === "GET") return json(res, 200, { signedIn: validSession(req), passwordSet: !!loadAuth() });
    if (req.method !== "GET" && !sameOriginApi(req)) return json(res, 403, { error: "Forbidden" });

    if (p === "/admin/api/login" && req.method === "POST") {
      if (tooManyAttempts(ip)) return json(res, 429, { error: "Too many tries. Wait 15 minutes." });
      let body; try { body = JSON.parse(await readBody(req, 10 * 1024)); } catch (e) { return json(res, 400, { error: "Bad request" }); }
      if (!checkPassword(body.password)) { noteFailure(ip); return json(res, 401, { error: "Wrong password" }); }
      attempts.delete(ip);
      const cookie = "mct_admin=" + makeSession() + "; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=" + SESSION_HOURS * 3600 + (SECURE_COOKIE ? "; Secure" : "");
      return json(res, 200, { ok: true }, { "Set-Cookie": cookie });
    }
    if (p === "/admin/api/logout" && req.method === "POST") {
      return json(res, 200, { ok: true }, { "Set-Cookie": "mct_admin=; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=0" + (SECURE_COOKIE ? "; Secure" : "") });
    }

    if (!validSession(req)) return json(res, 401, { error: "Please sign in" });

    if (p === "/admin/api/content" && req.method === "GET") return json(res, 200, { content: loadContent(), slots: IMAGE_SLOTS });
    if (p === "/admin/api/content" && req.method === "PUT") {
      let body; try { body = JSON.parse(await readBody(req, 100 * 1024)); } catch (e) { return json(res, 400, { error: "Bad request" }); }
      const next = cleanContent(body || {}, loadContent());
      saveContent(next);
      return json(res, 200, { ok: true, content: next });
    }
    if (p === "/admin/api/upload" && req.method === "POST") {
      let body;
      try { body = JSON.parse(await readBody(req, Math.ceil(MAX_UPLOAD_BYTES * 1.4) + 1024)); }
      catch (e) { return json(res, 413, { error: "Photo is too large (6 MB max)" }); }
      if (!IMAGE_SLOTS.includes(body.slot)) return json(res, 400, { error: "Unknown photo spot" });
      const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(body.data || "");
      if (!m) return json(res, 400, { error: "Use a JPG, PNG or WebP photo" });
      const buf = Buffer.from(m[2], "base64");
      const magic = { jpeg: [0xff, 0xd8, 0xff], png: [0x89, 0x50, 0x4e, 0x47], webp: [0x52, 0x49, 0x46, 0x46] }[m[1]];
      if (buf.length > MAX_UPLOAD_BYTES || !magic.every((b, i) => buf[i] === b)) return json(res, 400, { error: "That file is not a valid photo" });
      const ext = m[1] === "jpeg" ? "jpg" : m[1];
      const name = body.slot + "-" + Date.now() + "-" + crypto.randomBytes(4).toString("hex") + "." + ext;
      fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
      const content = loadContent();
      content.images = Object.assign({}, content.images, { [body.slot]: "assets/img/uploads/" + name });
      saveContent(content);
      return json(res, 200, { ok: true, src: content.images[body.slot] });
    }
    if (p === "/admin/api/reset-photo" && req.method === "POST") {
      let body; try { body = JSON.parse(await readBody(req, 1024)); } catch (e) { return json(res, 400, { error: "Bad request" }); }
      if (!IMAGE_SLOTS.includes(body.slot)) return json(res, 400, { error: "Unknown photo spot" });
      const content = loadContent();
      content.images = Object.assign({}, content.images); delete content.images[body.slot];
      saveContent(content);
      return json(res, 200, { ok: true });
    }
    return json(res, 404, { error: "Not found" });
  }

  // Public static files
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Method not allowed");
  if (p === "/") p = "/index.html";
  const allowed = PUBLIC_FILES.has(p) || PUBLIC_DIRS.some((d) => p.startsWith(d));
  const filePath = path.normalize(path.join(ROOT, p));
  if (!allowed || !filePath.startsWith(ROOT + path.sep) || p.includes("..")) return send(res, 404, "Not found", { "Content-Type": "text/plain" });
  return serveFile(res, filePath, p === "/index.html" ? "no-cache" : undefined);
}

http.createServer((req, res) => {
  handle(req, res).catch((e) => { console.error(e); if (!res.headersSent) json(res, 500, { error: "Server error" }); });
}).listen(PORT, HOST, () => {
  console.log("Motor City site on http://" + HOST + ":" + PORT + "  (admin: /admin)");
  if (!loadAuth()) console.log("No admin password yet. Run: node server/set-password.js");
});
