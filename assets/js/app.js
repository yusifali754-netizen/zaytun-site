/* Zaytun site: language, downloads, contact form. No cookies, no storage, no tracking. */
(function () {
  "use strict";

  var S = window.SITE || {};
  var P = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  var T = window.I18N || { en: {}, ar: {} };
  var root = document.documentElement;
  var lang = root.lang === "ar" ? "ar" : "en";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function L(o) { return o == null ? "" : typeof o === "string" ? o : (o[lang] != null ? o[lang] : (o.en || "")); }
  function t(k, vars) {
    var s = (T[lang] && T[lang][k]) || (T.en && T.en[k]) || k;
    vars = vars || {};
    vars.developer = L(S.developer);
    Object.keys(vars).forEach(function (v) { s = s.split("{" + v + "}").join(String(vars[v])); });
    return s;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDate(d) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d || "")) return "";
    var p = d.split("-");
    try {
      return new Intl.DateTimeFormat(lang === "ar" ? "ar-SD" : "en-GB",
        { year: "numeric", month: "long", day: "numeric", numberingSystem: "latn" })
        .format(new Date(+p[0], +p[1] - 1, +p[2]));
    } catch (e) { return d; }
  }

  // ---------- validation helpers (config is owner-written, but never trusted blindly) ----------
  var EMAIL_RE = /^[^\s@<>()[\]\\,;:"']{1,64}@[A-Za-z0-9.-]{1,180}\.[A-Za-z]{2,24}$/;
  var SLUG_RE = /^[A-Za-z0-9._-]{1,100}$/;
  var LOCAL_IMG_RE = /^assets\/[A-Za-z0-9/_-]+\.(png|jpe?g|webp|svg)$/i;
  function httpsUrl(u) {
    try { var x = new URL(u, location.href); return x.protocol === "https:" ? x.href : null; } catch (e) { return null; }
  }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }

  var ICONS = {
    windows: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5.5 10.5 4.4v7.1H3zm8.5-1.2L21 3v8.5h-9.5zM3 12.5h7.5v7.1L3 18.5zm8.5 0H21V21l-9.5-1.3z"/></svg>',
    android: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 10h12v8a1 1 0 0 1-1 1h-1v2.5a1.25 1.25 0 0 1-2.5 0V19h-3v2.5a1.25 1.25 0 0 1-2.5 0V19H7a1 1 0 0 1-1-1zm-2.75 0c.7 0 1.25.56 1.25 1.25v4.5a1.25 1.25 0 0 1-2.5 0v-4.5c0-.69.56-1.25 1.25-1.25m17.5 0c.7 0 1.25.56 1.25 1.25v4.5a1.25 1.25 0 0 1-2.5 0v-4.5c0-.69.56-1.25 1.25-1.25M15.5 4.2l1.2-1.6a.4.4 0 0 0-.64-.48l-1.27 1.7A6.6 6.6 0 0 0 12 3.3c-.98 0-1.92.2-2.79.52L7.94 2.12a.4.4 0 0 0-.64.48l1.2 1.6A5.6 5.6 0 0 0 6 9h12a5.6 5.6 0 0 0-2.5-4.8M9.5 7a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5m5 0a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5"/></svg>',
    download: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    phone: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
    plus: '<svg class="ic plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
  };
  var PLATFORMS = ["windows", "android", "mac", "linux"];

  function fileUrl(p, d) {
    if (d.url) return httpsUrl(d.url);
    var g = S.github || {};
    if (!SLUG_RE.test(g.user || "") || !SLUG_RE.test(g.repo || "") || !d.file || !p.releaseTag) return null;
    return "https://github.com/" + encodeURIComponent(g.user) + "/" + encodeURIComponent(g.repo) +
      "/releases/download/" + encodeURIComponent(p.releaseTag) + "/" + encodeURIComponent(d.file);
  }

  // ---------- device detection: decides what the one Download button gives ----------
  function deviceKind() {
    var ua = navigator.userAgent || "";
    if (/Android/i.test(ua)) return "android";
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
    if ((navigator.userAgentData && navigator.userAgentData.mobile) || /Mobi|Opera Mini|IEMobile/i.test(ua)) return "phone";
    return "desktop";
  }
  function findDownload(p, platform) {
    var d = (p.downloads || []).filter(function (x) { return x.platform === platform; })[0];
    if (!d) return null;
    var url = d.comingSoon ? null : fileUrl(p, d);
    return url ? { d: d, url: url } : null;
  }
  // Computers get the Windows app; Android gets the APK once it's published; other phones see the coming-soon page.
  function pickTarget(p) {
    var kind = deviceKind();
    if (kind === "desktop") {
      var win = findDownload(p, "windows");
      return win ? { kind: kind, platform: "windows", url: win.url, d: win.d } : null;
    }
    if (kind === "android") {
      var apk = findDownload(p, "android");
      if (apk) return { kind: kind, platform: "android", url: apk.url, d: apk.d };
    }
    return { kind: kind, platform: "soon", url: "coming-soon.html" };
  }
  function fileMeta(target) {
    var d = target.d;
    return [t("dl." + target.platform), d.file, d.size].filter(Boolean).join(" · ");
  }

  // ---------- downloads ----------
  function renderProducts() {
    var box = $("#products");
    if (!box) return;
    if (!P.length) { box.innerHTML = '<p class="empty">' + esc(t("dl.empty")) + "</p>"; return; }
    box.innerHTML = P.map(function (p, pi) {
      var meta =
        '<li>' + esc(t("dl.version")) + ' <bdi>' + esc(p.version) + '</bdi></li>' +
        (fmtDate(p.released) ? '<li>' + esc(t("dl.released")) + ' ' + esc(fmtDate(p.released)) + '</li>' : "") +
        (+p.trialDays > 0 ? '<li class="trial">' + esc(t("dl.trial", { n: +p.trialDays })) + '</li>' : "");

      var target = pickTarget(p), get;
      if (!target) {
        get = '<div class="get"><span class="btn btn-disabled btn-lg" aria-disabled="true">' + esc(t("dl.soon")) + '</span></div>';
      } else {
        var isFile = target.platform !== "soon";
        var info = isFile
          ? '<span class="get-ic">' + (ICONS[target.platform] || "") + '</span><div><strong dir="auto">' + esc(fileMeta(target)) + '</strong>' +
            (target.d.requirements ? '<span>' + esc(L(target.d.requirements)) + '</span>' : "") + '</div>'
          : '<span class="get-ic">' + ICONS.phone + '</span><div><span>' + esc(t("dl.phone")) + '</span></div>';
        get = '<div class="get" data-kind="' + target.kind + '" data-target="' + target.platform + '">' +
          '<div class="get-info">' + info + '</div>' +
          '<a class="btn btn-primary btn-lg get-btn" id="smart-dl" href="' + esc(target.url) + '"' + (isFile ? ' rel="noopener noreferrer"' : "") + '>' +
          ICONS.download + '<span>' + esc(t("dl.get")) + '</span></a></div>';
      }

      var rows = (p.downloads || []).filter(function (d) { return PLATFORMS.indexOf(d.platform) > -1; }).map(function (d) {
        var ready = !d.comingSoon && !!fileUrl(p, d);
        return '<li class="platform">' +
          '<span class="p-ic">' + (ICONS[d.platform] || "") + '</span>' +
          '<div class="p-info"><strong>' + esc(t("dl." + d.platform)) + '</strong>' +
          (d.requirements ? '<span>' + esc(L(d.requirements)) + '</span>' : "") + '</div>' +
          '<span class="status ' + (ready ? "status-ok" : "status-soon") + '">' + esc(t(ready ? "dl.ready" : "dl.soon")) + '</span></li>';
      }).join("");

      var log = Array.isArray(p.changelog) && p.changelog.length
        ? '<details class="changelog"><summary>' + esc(t("dl.changelog")) + ICONS.plus + '</summary>' +
          p.changelog.map(function (c) {
            var notes = (c.notes && (c.notes[lang] || c.notes.en)) || [];
            return '<h4><bdi>' + esc(c.version) + '</bdi> <span>' + esc(fmtDate(c.date)) + '</span></h4><ul>' +
              notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>";
          }).join("") + "</details>"
        : "";
      var next = (p.upcoming && (p.upcoming[lang] || p.upcoming.en)) || [];
      var soon = next.length
        ? '<div class="upcoming"><h3>' + esc(t("dl.upcoming")) + '</h3><ul>' +
          next.map(function (n) { return '<li><span class="soon-dot"></span>' + esc(n) + '</li>'; }).join("") + '</ul></div>'
        : "";
      var icon = LOCAL_IMG_RE.test(p.icon || "") ? p.icon : "assets/img/icon-192.png";
      return '<article class="product" id="' + esc(SLUG_RE.test(p.id || "") ? p.id : "p" + pi) + '">' +
        '<header class="product-head"><img src="' + esc(icon) + '" alt="" width="64" height="64">' +
        '<div><h2>' + esc(L(p.name)) + '</h2>' + (p.tagline ? '<p>' + esc(L(p.tagline)) + '</p>' : "") +
        '<ul class="chips">' + meta + '</ul></div></header>' + get +
        '<h3 class="platforms-title">' + esc(t("dl.platforms")) + '</h3><ul class="platforms">' + rows + '</ul>' + log + soon + '</article>';
    }).join("");
  }

  // home page: the hero button is the same smart button; the launch card links the APK once it exists
  function fillHome() {
    if (!P.length) return;
    var hero = $("#hero-dl"), meta = $("#hero-meta"), target = pickTarget(P[0]);
    if (hero && target) {
      hero.href = target.url;
      if (target.platform !== "soon") hero.rel = "noopener noreferrer";
      if (meta) meta.textContent = target.platform !== "soon" ? fileMeta(target) : "";
    }
    var apkBtn = $("#android-dl"), apk = findDownload(P[0], "android");
    if (apkBtn) {
      if (apk) { apkBtn.href = apk.url; apkBtn.rel = "noopener noreferrer"; }
      apkBtn.hidden = !apk;
    }
  }

  // ---------- loss calculator (runs only in the browser; nothing is sent or stored) ----------
  function waLink(text) {
    var wa = digits(S.whatsapp);
    return wa.length >= 8 && wa.length <= 15 ? "https://wa.me/" + wa + "?text=" + encodeURIComponent(text) : "contact.html";
  }
  function readSDG(id) {
    var el = document.getElementById(id);
    if (!el) return 0;
    var v = el.value.replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; })
                    .replace(/[\u06F0-\u06F9]/g, function (c) { return c.charCodeAt(0) - 0x6F0; })
                    .replace(/[^\d]/g, "");
    return Math.min(+v || 0, 1e12);
  }
  function calcCost() {
    var out = $("#cost-total");
    if (!out) return;
    var yearly = readSDG("c1") * 12 + readSDG("c2") * 52 + readSDG("c3") * 12;
    var shown = new Intl.NumberFormat("en-US").format(yearly);
    out.textContent = shown;
    var cta = $("#cost-wa");
    if (cta) cta.href = waLink(yearly > 0 ? t("cost.wa.text", { n: shown }) : t("contact.wa.text"));
    var wa = $("#wa-btn");
    if (wa) wa.href = waLink(t("contact.wa.text"));
    [cta, wa].forEach(function (a) { if (a && /^https:/.test(a.href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; } });
  }
  $$(".cost-field input").forEach(function (el) {
    el.addEventListener("input", calcCost);
    el.addEventListener("change", function () { var v = readSDG(el.id); el.value = v ? new Intl.NumberFormat("en-US").format(v) : ""; });
  });

  // coming-soon page: offer the Windows app instead
  function fillSoon() {
    var btn = $("#soon-win"), meta = $("#soon-meta");
    if (!btn || !P.length) return;
    // Android before the APK exists: "coming soon"; any other phone: "not available on this phone yet"
    var early = deviceKind() === "android" && !findDownload(P[0], "android");
    var title = $("#soon-title"), sub = $("#soon-sub");
    if (title) { title.setAttribute("data-i18n", early ? "soon.title" : "soon.other.title"); title.textContent = t(title.getAttribute("data-i18n")); }
    if (sub) { sub.setAttribute("data-i18n", early ? "soon.sub" : "soon.other.sub"); sub.textContent = t(sub.getAttribute("data-i18n")); }
    var win = findDownload(P[0], "windows");
    if (!win) { btn.hidden = true; return; }
    btn.href = win.url; btn.rel = "noopener noreferrer";
    if (meta) meta.textContent = [win.d.file, win.d.size].filter(Boolean).join(" · ");
  }

  // ---------- screenshots and artwork follow the language; the browser picks light/dark ----------
  function syncImages() {
    $$("picture[data-shot]").forEach(function (pic) {
      var base = "assets/img/screens/" + pic.getAttribute("data-shot") + "-" + lang;
      pic.querySelector("source").srcset = base + "-dark.webp";
      pic.querySelector("img").src = base + "-light.webp";
    });
    $$("picture[data-art]").forEach(function (pic) {
      pic.querySelector("source").srcset = "assets/img/artwork-" + lang + "-dark.webp";
      pic.querySelector("img").src = "assets/img/artwork-" + lang + "-light.webp";
    });
  }

  var tabs = $$('[role="tab"]');
  function selectTab(tab) {
    tabs.forEach(function (b) {
      var on = b === tab;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { selectTab(b); });
    b.addEventListener("keydown", function (e) {
      var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      if (root.dir === "rtl") d = -d;
      var n = tabs[(i + d + tabs.length) % tabs.length];
      selectTab(n); n.focus(); e.preventDefault();
    });
  });

  // ---------- contact details, developer, price ----------
  function fillSite() {
    var email = EMAIL_RE.test(S.email || "") ? S.email : "";
    var wa = digits(S.whatsapp); if (wa.length < 8 || wa.length > 15) wa = "";
    var phone = /^\+?[\d\s()-]{6,20}$/.test(S.phone || "") ? S.phone.trim() : "";
    var fb = httpsUrl(S.facebook || "");
    if (fb && !/^https:\/\/(www\.|m\.)?(facebook|fb)\.com\//i.test(fb)) fb = null;
    $$("[data-site]").forEach(function (el) {
      var k = el.getAttribute("data-site");
      if (k === "name") { el.textContent = el.classList.contains("wordmark") ? L(S.name).toLowerCase() : L(S.name); return; }
      if (k === "developer") { el.textContent = L(S.developer); return; }
      var ok = true;
      if (k === "email") { ok = !!email; if (ok) { el.textContent = email; el.href = "mailto:" + email; } }
      else if (k === "whatsapp") { ok = !!wa; if (ok) { el.textContent = "+" + wa; el.href = "https://wa.me/" + wa; } }
      else if (k === "phone") { ok = !!phone; if (ok) { el.textContent = phone; el.href = "tel:" + phone.replace(/[^\d+]/g, ""); } }
      else if (k === "facebook") {
        ok = !!fb;
        if (ok) { el.href = fb; if (!el.hasAttribute("data-i18n")) el.textContent = fb.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""); }
      }
      if (ok && /^https:/.test(el.href)) { el.target = "_blank"; el.rel = "noopener noreferrer"; }
      var row = el.closest("[data-row]") || el;
      row.hidden = !ok;
    });

    var av = $("#dev-avatar");
    if (av) {
      if (LOCAL_IMG_RE.test(S.developerPhoto || "")) {
        av.innerHTML = '<img src="' + esc(S.developerPhoto) + '" alt="' + esc(L(S.developer)) + '" width="900" height="900" loading="lazy">';
      } else {
        av.textContent = L(S.developer).trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase();
      }
    }
    var price = $("#license-price"), pv = L(S.licensePrice).trim();
    if (price && pv && pv.length <= 40) { price.textContent = pv; price.classList.add("has-price"); }
  }

  // ---------- language (kept in the address, never stored) ----------
  function syncLinks() {
    $$("a[href]").forEach(function (a) {
      var m = /^([\w-]+\.html)(?:\?[^#]*)?(#.*)?$/.exec(a.getAttribute("href"));
      if (m) a.setAttribute("href", m[1] + "?lang=" + lang + (m[2] || ""));
    });
    try {
      var u = new URL(location.href);
      u.searchParams.set("lang", lang);
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) { /* file:// previews may refuse; harmless */ }
  }

  function apply() {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    // phone-app wording: "available" once the APK is listed in products.js, "coming soon" until then
    var apkLive = !!(P.length && findDownload(P[0], "android"));
    $$("[data-soon]").forEach(function (el) {
      if (!el.hasAttribute("data-live")) el.setAttribute("data-live", el.getAttribute("data-i18n"));
      el.setAttribute("data-i18n", el.getAttribute(apkLive ? "data-live" : "data-soon"));
    });
    $$("[data-needs-apk]").forEach(function (el) { el.hidden = !apkLive; });
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-alt]").forEach(function (el) { el.alt = t(el.getAttribute("data-i18n-alt")); });
    $$("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
    var b = document.body;
    var page = b.getAttribute("data-page");
    document.title = L(S.name) + " | " + t(b.getAttribute("data-title"));
    var md = $('meta[name="description"]'); if (md) md.setAttribute("content", t(b.getAttribute("data-desc")));
    $$("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === page) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var lb = $("#lang-btn");
    if (lb) { lb.setAttribute("aria-label", t("lang.label")); lb.setAttribute("lang", lang === "ar" ? "en" : "ar"); }
    var y = $("#year"); if (y) y.textContent = String(new Date().getFullYear());
    fillSite();
    renderProducts();
    fillSoon();
    fillHome();
    calcCost();
    syncImages();
    syncLinks();
  }

  var langBtn = $("#lang-btn");
  if (langBtn) langBtn.addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; apply(); });

  // ---------- mobile menu ----------
  var menuBtn = $("#menu-btn"), nav = $("#site-nav");
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
    document.addEventListener("click", function (e) { if (nav.classList.contains("open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 860) setMenu(false); });
  }

  // ---------- contact form (sent to Web3Forms, which emails you) ----------
  var form = $("#contact-form");
  if (form) {
    var status = $("#form-status"), send = form.querySelector('button[type="submit"]');
    var TOPICS = ["license", "support", "idea", "other"];
    var COOLDOWN_MS = 60000, lastSent = 0, busy = false; // in memory only

    var setStatus = function (key, kind) {
      status.setAttribute("data-i18n", key);
      status.textContent = t(key);
      status.className = "form-status " + (kind || "");
    };
    var field = function (n) { return form.elements.namedItem(n); };
    var rules = {
      name: function (v) { return v.length >= 2 && v.length <= 100; },
      email: function (v) { return v.length <= 150 && EMAIL_RE.test(v); },
      message: function (v) { return v.length >= 2 && v.length <= 5000; }
    };
    form.addEventListener("input", function (e) {
      var n = e.target.name;
      if (rules[n] && e.target.getAttribute("aria-invalid") === "true" && rules[n](e.target.value.trim())) e.target.setAttribute("aria-invalid", "false");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      var first = null;
      Object.keys(rules).forEach(function (n) {
        var el = field(n), ok = rules[n](el.value.trim());
        el.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok && !first) first = el;
      });
      if (first) { setStatus("form.invalid", "err"); first.focus(); return; }

      // bots fill hidden fields; quietly pretend it worked
      if (field("botcheck").value) { form.reset(); setStatus("form.sent", "ok"); return; }
      if (Date.now() - lastSent < COOLDOWN_MS) { setStatus("form.wait", "err"); return; }
      if (!/^[A-Za-z0-9-]{20,64}$/.test(S.web3formsKey || "") || /^YOUR/i.test(S.web3formsKey)) { setStatus("form.notsetup", "err"); return; }

      var topic = field("topic").value;
      if (TOPICS.indexOf(topic) < 0) topic = "other";
      var topicLabel = (T.en && T.en["topic." + topic]) || topic;

      busy = true; send.disabled = true;
      send.setAttribute("data-i18n", "form.sending"); send.textContent = t("form.sending");
      status.removeAttribute("data-i18n"); status.textContent = ""; status.className = "form-status";

      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: S.web3formsKey,
          subject: "Zaytun website: " + topicLabel,
          from_name: "Zaytun website",
          name: field("name").value.trim().slice(0, 100),
          email: field("email").value.trim().slice(0, 150),
          topic: topicLabel,
          message: field("message").value.trim().slice(0, 5000),
          language: lang === "ar" ? "Arabic" : "English",
          botcheck: ""
        }),
        signal: ctrl ? ctrl.signal : undefined,
        credentials: "omit",
        referrerPolicy: "no-referrer"
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.success) throw new Error("rejected");
        lastSent = Date.now();
        form.reset();
        $$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
        setStatus("form.sent", "ok");
      }).catch(function () {
        setStatus("form.error", "err");
      }).then(function () {
        if (timer) clearTimeout(timer);
        busy = false; send.disabled = false;
        send.setAttribute("data-i18n", "form.send"); send.textContent = t("form.send");
      });
    });
  }

  var reveals = $$(".reveal");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || calm) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  apply();
})();
