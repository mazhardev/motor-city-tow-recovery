(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.remove("no-js");

  var cfg = window.SITE_CONFIG || {};

  /* Build a WhatsApp click-to-chat link with the request typed in.
     Returns "" if no valid number is set. */
  function buildWhatsAppUrl(number, f, businessName) {
    var digits = String(number || "").replace(/\D/g, "");
    if (digits.length < 8) return "";
    var clean = function (v) { return String(v || "").trim(); };
    var lines = [
      "Hi " + (businessName || "there") + ", I need help.",
      "",
      "Name: " + clean(f.name),
      "Phone: " + clean(f.phone)
    ];
    if (clean(f.email)) lines.push("Email: " + clean(f.email));
    lines.push("Service: " + clean(f.service));
    if (clean(f.vehicle)) lines.push("Vehicle: " + clean(f.vehicle));
    if (clean(f.location)) lines.push("Pickup location: " + clean(f.location));
    if (clean(f.message)) { lines.push(""); lines.push("Details: " + clean(f.message)); }
    return "https://wa.me/" + digits + "?text=" + encodeURIComponent(lines.join("\n"));
  }
  window.buildWhatsAppUrl = buildWhatsAppUrl;
  var DEFAULT_NAME = "Motor City Tow & Recovery";

  /* ---------- Fill in business details from config.js ---------- */
  var addr = cfg.address || {};
  var addressFull = [addr.street, addr.city, [addr.region, addr.postalCode].filter(Boolean).join(" ")]
    .filter(Boolean).join(", ");
  var values = {
    businessName: cfg.businessName,
    legalName: cfg.legalName,
    slogan: cfg.slogan,
    phoneDisplay: cfg.phoneDisplay,
    email: cfg.email,
    addressFull: addressFull,
    hoursShort: cfg.hoursShort,
    hoursLong: cfg.hoursLong
  };

  document.querySelectorAll("[data-cfg]").forEach(function (el) {
    var v = values[el.getAttribute("data-cfg")];
    if (v) el.textContent = v;
  });

  if (cfg.phoneLink) {
    document.querySelectorAll("[data-tel]").forEach(function (el) {
      el.setAttribute("href", "tel:" + cfg.phoneLink);
    });
  }
  if (cfg.email) {
    document.querySelectorAll("[data-mailto]").forEach(function (el) {
      el.setAttribute("href", "mailto:" + cfg.email);
    });
    document.querySelectorAll("[data-email-item]").forEach(function (el) {
      el.hidden = false;
    });
  }

  document.querySelectorAll("[data-cfg-list]").forEach(function (el) {
    var list = cfg[el.getAttribute("data-cfg-list")];
    if (!Array.isArray(list) || !list.length) return;
    el.innerHTML = "";
    list.forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      el.appendChild(li);
    });
  });

  if (cfg.mapQuery) {
    var map = document.querySelector("[data-map]");
    if (map) {
      map.src = "https://maps.google.com/maps?q=" + encodeURIComponent(cfg.mapQuery) +
        "&z=" + (cfg.mapZoom || 10) + "&output=embed";
    }
  }

  // Keep the page title and logo alt text in step if the business name changes
  if (cfg.businessName && cfg.businessName !== DEFAULT_NAME) {
    document.title = document.title.split(DEFAULT_NAME).join(cfg.businessName);
    document.querySelectorAll("img[alt*='Motor City']").forEach(function (img) {
      img.alt = cfg.businessName + " logo";
    });
  }

  // Content managed from the admin panel (only present when the site runs on its own server)
  if (Array.isArray(cfg.services)) {
    cfg.services.forEach(function (svc, i) {
      if (!svc) return;
      var t = document.querySelector('[data-svc-title="' + i + '"]');
      var d = document.querySelector('[data-svc-text="' + i + '"]');
      if (t && svc.title) t.textContent = svc.title;
      if (d && svc.text) d.textContent = svc.text;
    });
  }
  if (Array.isArray(cfg.hours)) {
    cfg.hours.forEach(function (row, i) {
      if (!row) return;
      var l = document.querySelector('[data-hours-label="' + i + '"]');
      var v = document.querySelector('[data-hours-value="' + i + '"]');
      if (l && row.label) l.textContent = row.label;
      if (v && row.value) v.textContent = row.value;
    });
  }
  if (cfg.images && typeof cfg.images === "object") {
    document.querySelectorAll("img[data-img]").forEach(function (img) {
      var src = cfg.images[img.getAttribute("data-img")];
      if (typeof src === "string" && /^assets\/img\/[\w\-\/.]+$/.test(src)) {
        img.src = src;
        img.removeAttribute("width");
        img.removeAttribute("height");
      }
    });
  }

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Structured data for search engines (local business) ---------- */
  try {
    var ld = {
      "@context": "https://schema.org",
      "@type": "AutomotiveBusiness",
      "additionalType": "https://en.wikipedia.org/wiki/Tow_truck",
      "name": cfg.businessName || DEFAULT_NAME,
      "legalName": cfg.legalName,
      "slogan": cfg.slogan,
      "description": "24/7 towing, flatbed towing, accident recovery and roadside assistance in Detroit and Metro Detroit.",
      "url": cfg.siteUrl,
      "image": (cfg.siteUrl || "") + "assets/img/flatbed.jpg",
      "logo": (cfg.siteUrl || "") + "assets/img/logo.png",
      "telephone": cfg.phoneLink,
      "email": cfg.email || undefined,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": addr.street || undefined,
        "addressLocality": addr.city,
        "addressRegion": addr.region,
        "postalCode": addr.postalCode || undefined,
        "addressCountry": addr.country
      },
      "areaServed": (cfg.serviceArea || []).map(function (a) {
        return { "@type": /County/.test(a) ? "AdministrativeArea" : "City", "name": a + ", MI" };
      }),
      "openingHoursSpecification": [{
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "00:00",
        "closes": "23:59"
      }],
      "makesOffer": ["Emergency towing", "Accident recovery", "Flatbed towing", "Roadside assistance",
        "Vehicle transportation", "Jump-starts", "Tire changes", "Vehicle lockout assistance",
        "Fuel delivery", "Winch-out services", "Vehicle storage"].map(function (s) {
        return { "@type": "Offer", "itemOffered": { "@type": "Service", "name": s } };
      })
    };
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  } catch (e) { /* ignore */ }

  /* ---------- Header + mobile menu ---------- */
  var header = document.querySelector(".header");
  var onScroll = function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) placeMenu();
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    document.documentElement.classList.toggle("nav-open", open);
  }
  // Start the mobile menu right under the header, wherever the header sits on screen
  function placeMenu() {
    if (!header || !nav) return;
    var bottom = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
    nav.style.top = bottom + "px";
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) { setMenu(false); nav.style.top = ""; }
      else if (nav.classList.contains("is-open")) placeMenu();
    });
  }

  /* ---------- Mobile call bar: show once the hero's own buttons scroll away ---------- */
  var mobilebar = document.querySelector(".mobilebar");
  var heroActions = document.querySelector(".hero__actions");
  if (mobilebar) {
    if (heroActions && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        mobilebar.classList.toggle("is-visible", !entries[0].isIntersecting);
      }, { threshold: 0 }).observe(heroActions);
    } else {
      mobilebar.classList.add("is-visible");
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
    // Safety net: show everything after a moment even if it was never scrolled into view
    // (full-page screenshots, some crawlers, very fast scrolling).
    setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }, 2500);
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = form.querySelector(".form__status");
    var setStatus = function (msg, type) {
      status.textContent = msg;
      status.className = "form__status" + (type ? " is-" + type : "");
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var required = ["name", "phone", "service"];
      var missing = [];
      required.forEach(function (n) {
        var field = form.elements[n];
        var ok = field && field.value.trim() !== "";
        field.classList.toggle("is-invalid", !ok);
        if (!ok) missing.push(field);
      });
      var emailField = form.elements.email;
      if (emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
        emailField.classList.add("is-invalid");
        missing.push(emailField);
      } else {
        emailField.classList.remove("is-invalid");
      }
      if (missing.length) {
        setStatus("Please fill in your name, phone number and the service you need.", "error");
        missing[0].focus();
        return;
      }

      var url = buildWhatsAppUrl(cfg.whatsappNumber, {
        name: form.elements.name.value,
        phone: form.elements.phone.value,
        email: form.elements.email.value,
        service: form.elements.service.value,
        vehicle: form.elements.vehicle.value,
        location: form.elements.location.value,
        message: form.elements.message.value
      }, cfg.businessName);

      if (!url) {
        setStatus("Sorry, the form isn't set up yet. Please call us instead.", "error");
        return;
      }

      // Open WhatsApp: the app on phones, WhatsApp Web / Desktop in a new tab on computers.
      var win = window.open(url, "_blank");
      if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
      else { window.location.href = url; }
      setStatus("WhatsApp is opening with your request typed in. Just press send there.", "ok");
    });

    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      el.addEventListener("input", function () { el.classList.remove("is-invalid"); });
    });
  }
})();
