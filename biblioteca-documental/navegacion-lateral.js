/* SN-BDA-UI-01: control independiente de navegación, sin persistencia ni acceso a datos. */
(() => {
  "use strict";
  const button = document.querySelector("header > .library-nav-toggle");
  const nav = document.getElementById("libraryGeneralNav");
  if (!button || !nav) return;
  const narrow = window.matchMedia("(max-width: 760px)");
  const setExpanded = (expanded) => {
    document.body.toggleAttribute("data-library-nav-collapsed", !expanded);
    button.setAttribute("aria-expanded", String(expanded));
    button.setAttribute("aria-label", expanded ? "Contraer menú lateral" : "Expandir menú lateral");
  };
  setExpanded(!narrow.matches);
  button.hidden = false;
  button.addEventListener("click", () => setExpanded(button.getAttribute("aria-expanded") !== "true"));
  const onResize = () => setExpanded(!narrow.matches);
  if (narrow.addEventListener) narrow.addEventListener("change", onResize);
  else narrow.addListener(onResize);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && narrow.matches && button.getAttribute("aria-expanded") === "true") {
      setExpanded(false);
      button.focus();
    }
  });
})();
