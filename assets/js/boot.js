/* Runs before the page paints: picks the language and blocks framing. */
(function () {
  "use strict";
  var d = document.documentElement;
  d.classList.add("js");

  // Language comes from the address (?lang=ar) or the browser. Nothing is stored.
  var q = /[?&]lang=(ar|en)(?:&|#|$)/.exec(location.search);
  var nav = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
  var lang = q ? q[1] : (nav.indexOf("ar") === 0 ? "ar" : "en");
  d.lang = lang;
  d.dir = lang === "ar" ? "rtl" : "ltr";

  // Clickjacking guard: GitHub Pages can't send frame-ancestors / X-Frame-Options,
  // so refuse to show the site inside another site's frame.
  if (window.top !== window.self) {
    d.classList.add("framed");
    try { window.top.location.replace(window.self.location.href); } catch (e) { /* stays hidden */ }
  }
})();
