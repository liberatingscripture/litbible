// src/lib/read-hold.mjs
//
// The crossfade between /read and a chapter (Q291) begins with the page it
// opens whole. A browser draws a page as soon as its stylesheets are in,
// which on a first visit is before it has read the text, so the books faded
// into an empty page and the chapter came in afterward, in pieces (BVJ,
// 2026-12-02: "it just looked like it loaded various pieces"). So a page the
// crossfade arrives at waits, before it is first drawn, until the browser
// has read the part named here: the chapter's text, or the books. Only that
// arrival waits (`document.referrer`, which the site's referrer policy gives
// in full within the site); from anywhere else a chapter draws as it is
// read. A browser that can't wait (it doesn't know rel="expect") and has
// not read the part by the time it draws loads the page without the fade.
//
// The script is written into the page's head, where a waiting link still
// counts. `holdFor`'s source is what it runs, so it stands alone: it may use
// nothing but its arguments and the browser's own names.

/** /read's address, and a chapter's. */
export const READ_PATH = /^\/read\/?$/;
export const CHAPTER_PATH = /^\/[1-3]?[a-z]+-\d+\/?$/;

/**
 * @param {Document} doc
 * @param {Window} win
 * @param {RegExp} from the address the crossfade comes from
 * @param {string} id the part to wait for, read to its end
 */
export function holdFor(doc, win, from, id) {
  const last = new URL(doc.referrer);
  if (last.origin !== win.location.origin || !from.test(last.pathname)) return;
  const link = doc.createElement("link");
  link.rel = "expect";
  link.href = `#${id}`;
  link.setAttribute("blocking", "render");
  doc.head.append(link);
  win.addEventListener("pagereveal", (event) => {
    if (!doc.getElementById(id)) event.viewTransition?.skipTransition();
  });
}

/**
 * @param {RegExp} from
 * @param {string} id
 */
export function holdScript(from, id) {
  return `try{(${holdFor})(document,window,${from},${JSON.stringify(id)})}catch(_){}`;
}
