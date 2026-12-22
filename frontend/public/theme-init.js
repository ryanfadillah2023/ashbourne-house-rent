// Runs before React so the page paints in the right theme (no dark-to-light flash).
// Kept as a separate file instead of an inline <script> so a strict Content-Security-Policy still allows it.
(function () {
  var root = document.documentElement;
  var saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("ashbourne-display") || "{}") || {};
  } catch (e) {
    saved = {};
  }
  var mode = saved.mode === "light" || saved.mode === "dark" ? saved.mode : "system";
  var dark = mode === "system" ? !window.matchMedia("(prefers-color-scheme: light)").matches : mode === "dark";
  var more = saved.contrast === "more" || (saved.contrast !== "normal" && window.matchMedia("(prefers-contrast: more)").matches);
  root.setAttribute("data-theme", dark ? "dark" : "light");
  if (more) root.setAttribute("data-contrast", "more");
})();
