// src/scripts/desk/bookmark-mark.js
//
// How a mark in the margin's lanes looks and is named: a bookmark's red
// ribbon (BVJ, 2026-11-04), an outline for the one this tab is following (or
// has paused), which only rests at its verse until the follow ends; and a
// saved passage's pin, in the saved footnotes' tint (E324; BVJ, 2026-12-12:
// "The pin, in the footnotes' color"). The color is never the only cue: the
// mark's name says it too. Which look a bookmark has is `bookmarkLook`
// (bookmark-follow.js), which the rows' marks share (E28).

import { bookmarkLook } from "./bookmark-follow.js";

/**
 * @param {{ id: string, kind: string }} record a bookmark or a saved passage
 * @param {string} ref the verse, "Luke 1:2", or a saved passage's verses
 * @param {string} [name] a bookmark's name as shown ("Sermon prep")
 * @returns {{ className: string, name: string, glyph: "bookmark" | "pin" }}
 */
export function markLook(record, ref, name = "") {
  if (record.kind === "savedPassage") {
    return { className: "desk-bookmark-mark desk-saved-mark", name: `Saved passage, ${ref}`, glyph: "pin" };
  }
  const called = name ? `Bookmark “${name}”` : "Bookmark";
  if (bookmarkLook(record) === "resting") {
    return {
      className: "desk-bookmark-mark desk-bookmark-mark--resting",
      name: `${called}, resting here while it follows you, ${ref}`,
      glyph: "bookmark",
    };
  }
  return { className: "desk-bookmark-mark desk-bookmark-mark--moves", name: `${called}, ${ref}`, glyph: "bookmark" };
}
