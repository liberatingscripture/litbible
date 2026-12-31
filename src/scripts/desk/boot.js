// src/scripts/desk/boot.js
//
// What every page that runs the desk does first, shared by the shell
// (shell.js, on a reading page) and the desk's own pages, which are no
// reading surface and so have no panel (Study, /sheets, /collections, All
// settings): add the desk's stylesheet, and say what a record this page
// writes is stamped with.

// As text, added below as a <style>. A plain CSS import is gathered into
// every page's stylesheet by Astro, dynamic import or not, which would have
// every reader download the desk's styles.
import deskCss from "../../styles/desk.css?inline";
// Scripture's panes of tabs on Study (Featherboa's Phase 9b), a sheet of its
// own beside desk.css so the panes' rules are held whole by the tests.
import panesCss from "../../styles/desk-panes.css?inline";
// Study's frame (Phase 9c): the title row, the sidebar, and the box that
// pins them with the panes; its own sheet for the same reason.
import frameCss from "../../styles/desk-frame.css?inline";
// The Greek tab (Phase 12): its text, its details card, and its dictionary;
// its own sheet, right after desk.css, so the Greek's rules are held whole.
import greekCss from "../../styles/desk-greek.css?inline";
// A sheet's page (Phase 11): the editor as the paper on its desk; its own
// sheet, after the frame's, so its rules win a tie with the cards' in desk.css.
import sheetPageCss from "../../styles/desk-sheet-page.css?inline";
import { addTabStyle } from "./notebook-tab.js";
import { addSearchStyle } from "./search-style.js";
import { addSheetViewStyle } from "./sheets/sheet-view-style.js";
// Previews for the references in a reader's notes (N4). Chapter View, intros,
// articles and the glossary load it already; the notebook page
// doesn't, and a module loads once wherever it is asked for.
import "../ref-preview.js";

// What every record this page writes is stamped with (desk-ctx.js, its own
// module so a phone showing a shared sheet needn't load this one).
export { deskCtx } from "./desk-ctx.js";

/**
 * Add the desk's stylesheets to the page, once each: the tab's (which the
 * first stage may have added already), the search rows' (desk-search.css,
 * which /search adds by itself; LG8-10), a sheet's look (desk-sheet-view.css,
 * which a phone showing a shared sheet adds by itself; LG8-10), and the rest:
 * desk.css, then the Greek tab's (desk-greek.css), the panes' (desk-panes.css), Study's frame's
 * (desk-frame.css), and a sheet's page's (desk-sheet-page.css), after it so
 * their rules win a tie.
 */
export function addDeskStyle() {
  addTabStyle();
  addSearchStyle();
  addSheetViewStyle();
  if (document.querySelector("style[data-desk]")) return;
  const style = document.createElement("style");
  style.dataset.desk = "";
  style.textContent = deskCss;
  const greek = document.createElement("style");
  greek.dataset.deskGreek = "";
  greek.textContent = greekCss;
  const panes = document.createElement("style");
  panes.dataset.deskPanes = "";
  panes.textContent = panesCss;
  const frame = document.createElement("style");
  frame.dataset.deskFrame = "";
  frame.textContent = frameCss;
  const sheetPage = document.createElement("style");
  sheetPage.dataset.deskSheetPage = "";
  sheetPage.textContent = sheetPageCss;
  document.head.append(style, greek, panes, frame, sheetPage);
}
