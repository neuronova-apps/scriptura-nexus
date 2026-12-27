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
  // SN-INV-01.08.3: acceso al buscador integral en la barra utilitaria de los módulos existentes (sin alterar #libraryGeneralNav).
  const util = document.querySelector(".library-utility-nav");
  if (util && typeof util.querySelectorAll === "function") {
    const anchors = [...util.querySelectorAll("a")];
    const hasBuscador = anchors.some((a) => /\/buscador(\/|$)/.test(a.getAttribute("href") || "") || a.textContent?.trim() === "Buscador");
    if (!hasBuscador) {
      const central = anchors.find((a) => (a.getAttribute("href") || "").includes("dispositivos/central"));
      const home = anchors.find((a) => (a.textContent || "").trim() === "Inicio de SN");
      const baseHref = central
        ? central.getAttribute("href").replace(/dispositivos\/central\/?.*$/, "")
        : home
          ? `${home.getAttribute("href")}biblioteca-documental/`
          : "";
      const link = document.createElement("a");
      link.href = `${baseHref}buscador/`;
      link.textContent = "Buscador";
      util.insertBefore(link, util.firstChild);
    }
  }
})();
