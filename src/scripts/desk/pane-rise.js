// src/scripts/desk/pane-rise.js
//
// The right pane's foot, while the header shows (BVJ, 2026-12-01). Beside the
// text the Notebook is always the window's height less the place line
// (desk.css; BVJ, 2026-11-29), so while the header shows above the line the
// pane's foot is below the window, by the header's height. At the top of the
// page nothing brought it up: the tab's list scrolled to its own end and the
// last of it stayed out of sight. BVJ: "it won't let me scroll the right
// margin pane [down] to see the rest of the This verse tab. It should allow
// that. It would require allowing the top of that pane to scroll under the
// places line and header. I approve that."
//
// So the pane rises. Once its list is at its end, however it got there (a
// wheel, a key, a finger, the list's own scrollbar, a script), the pane goes
// up until its foot is at the window's bottom, its title passing under the
// line and the header, and it comes back down as the list scrolls up again.
// A list with nothing to scroll answers the wheel the same way. A keyboard's
// focus on something below the window, or under the bars, moves the pane as
// far as that needs. Choosing a tab brings it down (panel.js), so the tabs
// are in sight, and so does the header leaving, since the whole pane shows
// then.
//
// The pane's height and its place stay the stylesheet's. This sets one
// property on it, --desk-pane-rise, which desk.css draws as a translate, never
// past the header's height: a sticky box can't go above its own place in the
// page, and at the top of the page the pane is in it. Floating over the text,
// and wherever the whole pane shows, there is nothing to raise (riseRoom).

import { riseRoom } from "../../lib/desk-margin.mjs";

const PROP = "--desk-pane-rise";
const NEAR = 2; // px from the list's end that still count as its end (zoom leaves fractions)
const OFF = 24; // px up from the end before the pane comes back down
const GAP = 8; // px left around what a keyboard's focus lands on

/**
 * @param {HTMLElement} panel the Notebook panel, already in its rail
 * @returns {{ lower: () => void }}
 */
export function createPaneRise(panel) {
  const root = document.documentElement;
  let rise = 0;

  const px = (name) => Number.parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;

  /** How far it can rise as the page is now: 0 where the whole pane shows. */
  const room = () =>
    panel.parentElement && root.hasAttribute("data-desk-panes")
      ? riseRoom({
          header: px("--header-shown"),
          railBottom: panel.parentElement.getBoundingClientRect().bottom,
          windowHeight: window.innerHeight,
        })
      : 0;

  function set(to) {
    const next = to > 0 ? Math.min(Math.round(to), room()) : 0;
    if (next === rise) return;
    rise = next;
    if (rise) panel.style.setProperty(PROP, `${rise}px`);
    else panel.style.removeProperty(PROP);
  }

  // The showing list, at its end or scrolled up from it. A list put back to
  // its top (another chapter's, a shorter one) brings the pane down.
  function onScroll(e) {
    const body = e.target;
    if (!(body instanceof Element) || !body.classList.contains("desk-panel__body") || body.hidden) return;
    const left = body.scrollHeight - body.clientHeight - body.scrollTop;
    if (body.scrollTop > 0 && left <= NEAR) set(Infinity);
    else if (body.scrollTop <= 0 || left > OFF) set(0);
  }

  /** Whether `from`, or anything round it up to the list, scrolls that way. */
  function scrolls(from, body, down) {
    for (let n = from; n; n = n.parentElement) {
      const more = down ? n.scrollHeight - n.clientHeight - n.scrollTop > NEAR : n.scrollTop > 0;
      if (more && (n === body || /auto|scroll/.test(getComputedStyle(n).overflowY))) return true;
      if (n === body) return false;
    }
    return false;
  }

  // A wheel the list can't answer: it is at its end already, or it is too
  // short to scroll. Over the head, the tabs, or the foot line a wheel is the
  // page's, as ever.
  function onWheel(e) {
    if (e.ctrlKey || e.shiftKey || !e.deltaY) return;
    const body = e.target instanceof Element ? e.target.closest(".desk-panel__body") : null;
    if (!body || scrolls(e.target, body, e.deltaY > 0)) return;
    set(e.deltaY > 0 ? Infinity : 0);
  }

  // A keyboard's focus alone: moving the pane under a mouse's press would
  // take the control out from under the pointer before it let go.
  function onFocus(e) {
    const el = e.target;
    if (!(el instanceof Element) || el === panel || el.classList.contains("desk-panel__body")) return;
    let keyboard = false;
    try {
      keyboard = el.matches(":focus-visible");
    } catch {
      /* a browser without :focus-visible leaves the pane where it is */
    }
    if (!keyboard || !room()) return;
    const bars = px("--header-shown") + px("--stuck-line");
    const r = el.getBoundingClientRect();
    if (r.height > window.innerHeight - bars) return;
    if (r.bottom > window.innerHeight) set(rise + r.bottom - window.innerHeight + GAP);
    else if (r.top < bars) set(rise - (bars - r.top) - GAP);
  }

  // Raised, it keeps to the room there is: the header leaving takes all of it
  // (data-top, header-return.js), and the rail's end coming into view some.
  let queued = false;
  function keep() {
    if (!rise || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      if (rise) set(rise);
    });
  }

  panel.addEventListener("scroll", onScroll, { capture: true, passive: true });
  panel.addEventListener("wheel", onWheel, { passive: true });
  panel.addEventListener("focusin", onFocus);
  window.addEventListener("scroll", keep, { passive: true });
  window.addEventListener("resize", keep);
  if (typeof MutationObserver === "function") {
    new MutationObserver(() => rise && set(rise)).observe(root, { attributes: true, attributeFilter: ["data-top", "data-desk-panes"] });
  }

  return { lower: () => set(0) };
}
