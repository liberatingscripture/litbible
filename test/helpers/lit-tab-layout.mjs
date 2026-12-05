// test/helpers/lit-tab-layout.mjs
//
// A layout for Study's LIT tab in happy-dom, which lays nothing out (sizes
// are 0): every LIT tab's scroller (`.desk-lit__scroll`) is a box TAB.height
// tall at the window's top, and what its text holds is stacked inside it, a
// verse a 40px line, a heading 60px, a line of words (a draft's, a failed
// chapter's, its Try again, the loading line) 40px, a hidden element nothing,
// so the reading line (10% down) is at 40px. A chapter not drawn (DK-15) has
// its set height, and its words no box at all. A scroller's scrollTop stops
// at 0, as a browser's does. Everything outside a
// scroller keeps its own size: the getters chain to what was there before,
// so install this after a test's own stubs (the panes box's width).
//
// Never assert.equal two elements (happy-dom runs out of memory printing a
// failure): compare ids, numbers, and booleans.

export const TAB = { height: 400, width: 600 };
export const VERSE = 40;
export const HEADING = 60;
export const WORDS = 40;

function ownHeight(el) {
  if (el.hidden || el.matches("script, template, style")) return 0;
  if (el.matches("[data-verse]")) return VERSE;
  if (el.matches("h1, h2, h3")) return HEADING;
  if (el.matches(".read-on__stub, .read-on__retry, .desk-dp__status")) return WORDS;
  return null; // as tall as what it holds
}

/** Where each element of a tab's text lies inside it: { top, height }. */
function layout(text) {
  const boxes = new Map();
  let y = 0;
  const walk = (el) => {
    if (el.style?.display === "none") return;
    const top = y;
    const own = ownHeight(el);
    if (own != null) {
      y += own;
      boxes.set(el, { top, height: own });
      for (const inner of el.querySelectorAll("*")) boxes.set(inner, { top, height: own });
      return;
    }
    for (const child of el.children) walk(child);
    if (el.style?.height) y = top + Number.parseFloat(el.style.height);
    boxes.set(el, { top, height: y - top });
  };
  walk(text);
  return boxes;
}

const rect = (top, height, width) => ({ x: 0, y: top, left: 0, top, right: width, bottom: top + height, width, height });

const isScroller = (el) => Boolean(el.classList?.contains("desk-lit__scroll"));

/** Lay out every LIT tab in `window` from now on. */
export function installLitLayout(window) {
  const proto = window.Element.prototype;
  const ownRect = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function getBoundingClientRect() {
    if (isScroller(this)) return rect(0, TAB.height, TAB.width);
    const scroller = this.closest?.(".desk-lit__scroll");
    const text = scroller?.querySelector(".desk-lit__text");
    if (!text) return ownRect.call(this);
    const box = layout(text).get(this);
    return box ? rect(box.top - scroller.scrollTop, box.height, TAB.width) : rect(0, 0, 0);
  };
  const ownRects = proto.getClientRects;
  proto.getClientRects = function getClientRects() {
    if (!this.closest?.(".desk-lit__scroll")) return ownRects.call(this);
    const r = this.getBoundingClientRect();
    return r.height > 0 ? [r] : [];
  };

  const sizes = { clientHeight: TAB.height, clientWidth: TAB.width };
  for (const [name, value] of Object.entries(sizes)) {
    let base = null;
    for (let o = window.HTMLElement.prototype; o && !base; o = Object.getPrototypeOf(o)) base = Object.getOwnPropertyDescriptor(o, name);
    Object.defineProperty(window.HTMLElement.prototype, name, {
      configurable: true,
      get() {
        if (isScroller(this)) return value;
        return base?.get ? base.get.call(this) : 0;
      },
    });
  }

  let top = null;
  for (let o = proto; o && !top; o = Object.getPrototypeOf(o)) top = Object.getOwnPropertyDescriptor(o, "scrollTop");
  Object.defineProperty(proto, "scrollTop", {
    configurable: true,
    get() {
      return top.get.call(this);
    },
    set(value) {
      top.set.call(this, isScroller(this) ? Math.max(0, Number(value) || 0) : value);
    },
  });
}
