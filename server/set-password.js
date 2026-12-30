#!/usr/bin/env node
// Sets (or changes) the admin panel password. Usage:
//   node server/set-password.js
// It asks for the new password. Changing it also signs out everyone.
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const readline = require("readline");

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, "..", "data"));
const AUTH_FILE = path.join(DATA_DIR, "admin.json");

function save(password) {
  if (!password || password.length < 10) {
    console.error("Use at least 10 characters.");
    process.exit(1);
  }
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(AUTH_FILE, JSON.stringify({
    salt: salt.toString("hex"),
    hash: hash.toString("hex"),
    secret: crypto.randomBytes(32).toString("hex")
  }), { mode: 0o600 });
  console.log("Admin password saved.");
}

if (process.env.ADMIN_PASSWORD) {
  save(process.env.ADMIN_PASSWORD);
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question("New admin password: ", (pw) => { rl.close(); save(pw.trim()); });
}
