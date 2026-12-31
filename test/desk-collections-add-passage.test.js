// "Open collection" (D13, decision 27): the undo bar's link to a collection,
// which every place that adds to one says. A passage goes in through Save
// since E324, so the add itself is tested with the Save window
// (desk-save-collections-dom.test.js).

import { test } from "node:test";
import assert from "node:assert/strict";
import "./helpers/browser-env.mjs";

const { collectionHref, collectionLink, setCollectionOpener } = await import("../src/scripts/desk/collections/add-passage.js");

test("Open collection is the page's link, until /desk gives an opener; then a plain click shows it there (decision 27)", () => {
  const plain = collectionLink("c-1");
  assert.deepEqual(plain, { label: "Open collection", href: collectionHref("c-1") });
  const shown = [];
  setCollectionOpener((id) => shown.push(id));
  try {
    const link = collectionLink("c-1");
    assert.equal(link.href, collectionHref("c-1"), "still the page, for a modified click");
    link.open();
    assert.deepEqual(shown, ["c-1"]);
  } finally {
    setCollectionOpener(null);
  }
  assert.equal("open" in collectionLink("c-1"), false, "a chapter page has none");
});
