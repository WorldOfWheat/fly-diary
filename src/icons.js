const SVG_NS = "http://www.w3.org/2000/svg";

const ICON_PATHS = {
  "chevron-left": ["M15 5l-7 7 7 7"],
  "chevron-right": ["M9 5l7 7-7 7"],
  close: ["M6 6l12 12M18 6L6 18"],
};

export function createIcon(name) {
  const paths = ICON_PATHS[name];
  if (!paths) throw new Error(`unknown icon: ${name}`);
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("ui-icon");
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    svg.append(path);
  }
  return svg;
}
