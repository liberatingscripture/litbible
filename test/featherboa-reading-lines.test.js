// The reading page's lines sit evenly apart (Featherboa, "The reading
// page"; Checkpoint A, R1). A raised mark inside a line, a verse number or
// a footnote letter, keeps a line height of its own, or its line box rises
// above the line's and opens that line up: left to the paragraph's, a
// footnote letter added about 4px to 18 of John 1's 30 paragraphs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const global = read("src/styles/global.css");
const chapterText = read("src/components/ChapterText.astro");

test("a footnote letter keeps a line height of its own, so its line opens no wider", () => {
  assert.match(global, /\.chapter-paragraphs sup\.fn-ref\s*\{\s*line-height:\s*1;\s*\}/);
});

test("so does a verse number", () => {
  assert.match(chapterText, /\.chapter-paragraphs :global\(sup\.vn\),\s*\.chapter-paragraphs :global\(sup\[id\^="v"\]\)\s*\{[^}]*line-height:\s*1;/);
});
