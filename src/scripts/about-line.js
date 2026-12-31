// src/scripts/about-line.js
//
// About's line under the header (AboutLine.astro): the contents line
// (contents-line.js) over the page's four sections, each named as its row in
// the list names it, and the page's Back to top, which puts focus on the
// page's title. Without this file the list still reaches every section.

import { contentsLine } from "./contents-line.js";

const line = document.querySelector("[data-about-line]");

if (line) {
  const rows = new Map(
    Array.from(line.querySelectorAll("[data-line-target]"), (a) => [a.dataset.lineTarget, a.textContent.trim()]),
  );
  contentsLine({
    line,
    headings: () => Array.from(rows.keys(), (id) => document.getElementById(id)).filter(Boolean),
    name: (heading) => rows.get(heading.id) ?? "",
    top: document.querySelector("[data-line-top]"),
    title: document.getElementById("about-title"),
  });
}
