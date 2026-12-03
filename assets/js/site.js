// Small progressive enhancements. The site works fully without JavaScript.

(function () {
  "use strict";

  // ---- Dark mode toggle --------------------------------------------------
  // The initial theme is set in <head> (saved choice, else system setting).
  var root = document.documentElement;
  var toggle = document.querySelector(".theme-toggle");
  var systemDark = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;

  function savedTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (toggle) toggle.setAttribute("aria-pressed", String(theme === "dark"));
  }

  applyTheme(root.dataset.theme || "light");

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Follow the system setting live, unless the visitor picked a theme.
  if (systemDark && systemDark.addEventListener) {
    systemDark.addEventListener("change", function (event) {
      if (!savedTheme()) applyTheme(event.matches ? "dark" : "light");
    });
  }

  // ---- Live search on list pages -------------------------------------------
  var tools = document.querySelector("[data-search-tools]");
  var list = document.querySelector("[data-search-list]");
  if (tools && list) {
    var input = tools.querySelector("input");
    var empty = document.querySelector("[data-search-empty]");
    var entries = list.querySelectorAll("[data-search]");
    tools.hidden = entries.length < 2; // pointless with 0 or 1 entry
    input.addEventListener("input", function () {
      var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      entries.forEach(function (entry) {
        var text = entry.dataset.search.toLowerCase();
        var match = words.every(function (w) { return text.indexOf(w) !== -1; });
        entry.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  }

  // ---- Copy BibTeX ----------------------------------------------------------
  document.querySelectorAll("[data-copy-bibtex]").forEach(function (button) {
    button.addEventListener("click", function () {
      var text = button.parentElement.querySelector("pre").textContent;
      var status = button.nextElementSibling;
      if (!navigator.clipboard) { status.textContent = "Select the text above to copy it."; return; }
      navigator.clipboard.writeText(text).then(
        function () { status.textContent = "Copied."; },
        function () { status.textContent = "Select the text above to copy it."; }
      );
    });
  });

  // ---- Count PDF downloads and outbound links (GoatCounter events) ---------
  // Only does something on the published site, where the GoatCounter script is loaded
  // (site.yml → analytics). Events appear in the dashboard as "pdf: /path/file.pdf"
  // and "outbound: arxiv.org/abs/…".
  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[href]");
    if (!link || !window.goatcounter || !window.goatcounter.count) return;
    var url = new URL(link.href, location.href);
    var name = null;
    if (/\.pdf$/i.test(url.pathname)) {
      name = "pdf: " + (url.host === location.host ? url.pathname : url.host + url.pathname);
    } else if (/^https?:$/.test(url.protocol) && url.host !== location.host) {
      name = "outbound: " + url.host + url.pathname;
    }
    if (name) {
      window.goatcounter.count({ path: name, title: link.textContent.trim(), event: true });
    }
  });

  // ---- Print the CV ---------------------------------------------------------
  document.querySelectorAll("[data-print]").forEach(function (button) {
    button.addEventListener("click", function () { window.print(); });
  });
})();
