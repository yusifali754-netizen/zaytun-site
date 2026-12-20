/* Runs before the page paints: picks the language and blocks framing. */
(function () {
  "use strict";
  var d = document.documentElement;
  d.classList.add("js");

  // Arabic by default; ?lang=en in the address switches to English. Nothing is stored.
  var q = /[?&]lang=(ar|en)(?:&|#|$)/.exec(location.search);
  var lang = q ? q[1] : "ar";
  d.lang = lang;
  d.dir = lang === "ar" ? "rtl" : "ltr";

  // Clickjacking guard: GitHub Pages can't send frame-ancestors / X-Frame-Options,
  // so refuse to show the site inside another site's frame.
  if (window.top !== window.self) {
    d.classList.add("framed");
    try { window.top.location.replace(window.self.location.href); } catch (e) { /* stays hidden */ }
  }
})();
