import { test } from "node:test";
import assert from "node:assert/strict";
import { matchNouns, NOTEBOOK_GROUP_TITLE, notebookSearchHref, searchNotebook, searchTokens, snippetParts } from "../src/lib/desk-search.mjs";

const base = { schema: 1, created: "2026-10-01T00:00:00Z", modified: "2026-10-01T00:00:00Z", client: "web/test", contentVersion: "v1", labels: [] };
const note = (id, bookKey, chapter, verse, body, extra = {}) => ({ ...base, id, kind: "note", bookKey, chapter, verse, body, marker: "note", ...extra });
const prose = (id, body, extra) => ({ ...base, id, kind: "note", body, marker: "note", ...extra });

test("a query is folded into word tokens, and a lone letter is dropped beside longer words", () => {
  assert.deepEqual(searchTokens("Lemá  Sabachthani"), ["lema", "sabachthani"]);
  assert.deepEqual(searchTokens("God’s reign"), ["god", "reign"]);
  assert.deepEqual(searchTokens("a"), ["a"]);
  assert.deepEqual(searchTokens("  "), []);
});

test("words match by their beginning, ignoring case and accents, and every word must be there", () => {
  const records = [note("a", "romans", 8, 3, "On LIBERATION from the law"), note("b", "romans", 8, 4, "Law only")];
  assert.deepEqual(searchNotebook(records, "liber").map((h) => h.id), ["a"]);
  assert.deepEqual(searchNotebook(records, "law").map((h) => h.id), ["a", "b"]);
  assert.deepEqual(searchNotebook(records, "law liberation").map((h) => h.id), ["a"]);
  assert.deepEqual(searchNotebook(records, "iberation"), [], "not mid-word");
  assert.deepEqual(searchNotebook([note("c", "john", 1, 1, "Logós")], "logos").map((h) => h.id), ["c"]);
  assert.deepEqual(searchNotebook(records, ""), []);
});

test("results come in Bible order, then glossary notes, then article notes", () => {
  const records = [
    prose("art", "grace here", { article: "grace-article", targetTitle: "Grace" }),
    prose("gl", "grace here", { glossaryEntry: "grace", targetTitle: "Grace entry" }),
    note("late", "romans", 12, 1, "grace"),
    note("early", "matthew", 5, 3, "grace"),
    note("mid", "romans", 8, 2, "grace"),
  ];
  assert.deepEqual(searchNotebook(records, "grace").map((h) => h.id), ["early", "mid", "late", "gl", "art"]);
  const onEntry = searchNotebook(records, "grace").find((h) => h.id === "gl");
  assert.equal(onEntry.reference, "Glossary: Grace entry");
  assert.equal(onEntry.href, "/glossary/#grace");
});

test("each kind is found by its own words, and a trashed record or one of a kind this code doesn't know (a hidden record, 4d) never is", () => {
  const records = [
    { ...base, id: "h", kind: "highlight", bookKey: "john", chapter: 3, verse: 16, color: "yellow", quote: { exact: "loved the world", prefix: "", suffix: "" } },
    { ...base, id: "b", kind: "bookmark", follow: true, bookKey: "john", chapter: 3, verse: 17, name: "Sunday world sermon" }, // found by its name
    { ...base, id: "s", kind: "savedPassage", bookKey: "john", chapter: 3, verse: 19, label: "world" }, // an old name: carried, never searched
    { ...base, id: "p", kind: "place", bookKey: "john", chapter: 3, verse: 1, name: "World place" },
    { ...base, id: "f", kind: "footnotePin", bookKey: "john", chapter: 3, verse: 16, footnote: "The world here means all", n: 1 },
    { ...base, id: "x", kind: "hidden", bookKey: "john", chapter: 3, verse: 18, body: "world, brace for this" },
    { ...base, id: "t", kind: "trash", deletedId: "n", deletedKind: "note", deletedAt: base.created, record: note("n", "john", 3, 2, "world") },
    note("n2", "john", 3, 2, "no match"),
  ];
  const hits = searchNotebook(records, "world");
  assert.deepEqual(hits.map((h) => h.id), ["p", "h", "f", "b"], "a bookmark by its name, a saved passage never by its old one");
  assert.equal(hits.find((h) => h.id === "b").label, "Bookmark", "no Moves or Stays put: every bookmark moves");
  assert.equal(hits.find((h) => h.id === "p").label, "Place");
  assert.equal(hits.find((h) => h.id === "f").label, "Saved footnote");
  assert.equal(hits[0].reference, "John 3:1");
  assert.equal(hits[0].href, "/john-3/#v1");
});

test("a label name finds the saved passages that carry it, and says so; a saved passage's old name and a note's old label are not searched (E149)", () => {
  const records = [
    { ...base, id: "L", kind: "label", name: "Thursday group" },
    { ...base, id: "a", kind: "savedPassage", bookKey: "luke", chapter: 15, verse: 11, label: "The lost son", labels: ["L"] },
    note("b", "luke", 15, 4, "The lost sheep", { labels: ["L"] }),
  ];
  const hits = searchNotebook(records, "thursday");
  assert.deepEqual(hits.map((h) => h.id), ["a"]);
  assert.equal(hits[0].parts.map((p) => p.text).join(""), "Label: Thursday group");
  assert.deepEqual(searchNotebook(records, "lost thursday").map((h) => h.id), [], "an old name is not searched, so it does not join the label");
  assert.equal(hits[0].kind, "savedPassage");
  assert.equal(hits[0].label, "Saved passage");
});

test("the book filter keeps one book's records", () => {
  const records = [note("a", "luke", 1, 1, "word"), note("b", "john", 1, 1, "word")];
  assert.deepEqual(searchNotebook(records, "word", { bookKey: "john" }).map((h) => h.id), ["b"]);
});

test("a snippet is parts to draw: the match marked, the cut shown, no HTML made", () => {
  const text = "<b>Before</b> the long preface that runs on and on and on before it ever reaches the point, which is liberation, and then more words follow after it for a good while, and then a great many more words follow after those words as well, so that the cut is certain";
  const parts = snippetParts(text, ["liber"]);
  assert.deepEqual(parts.filter((p) => p.mark).map((p) => p.text), ["liberation"]);
  assert.ok(parts[0].text.startsWith("…"), "cut at the start");
  assert.ok(parts.at(-1).text.endsWith("…"), "and at the end");
  assert.equal(snippetParts("nothing here", ["liber"]), null);
  const short = snippetParts("A line\nover two\n\nlines", ["two"]);
  assert.equal(short.map((p) => p.text).join(""), "A line over two lines", "whitespace collapsed");
  assert.ok(!short[0].text.startsWith("…"));
});

test("the notebook page's address carries the query", () => {
  assert.equal(notebookSearchHref("grace & peace"), "/study/?notebook#q=grace%20%26%20peace");
  assert.equal(notebookSearchHref("  "), "/study/?notebook");
});

test("a note on a footnote is found by the words of its footnote", () => {
  const onFn = note("fn", "romans", 8, 3, "My own reading of it", { footnote: "The Greek sarx means flesh here." });
  assert.deepEqual(searchNotebook([onFn], "sarx").map((h) => h.id), ["fn"]);
  assert.deepEqual(searchNotebook([onFn], "reading").map((h) => h.id), ["fn"], "its own words still count");
});

test("a final sigma typed as σ is read as ς, in the query and in the note (BA40)", () => {
  const records = [note("g", "john", 1, 1, "πίστις")];
  for (const q of ["πιστισ", "πιστις", "ΠΙΣΤΙΣ", "πίστις"]) {
    assert.deepEqual(searchNotebook(records, q).map((h) => h.id), ["g"], q);
  }
  assert.deepEqual(searchTokens("πίστις"), ["πιστισ"]);
  assert.deepEqual(searchTokens("πιστισ"), ["πιστισ"]);
  const parts = snippetParts("Faith is πίστις in Greek", searchTokens("πιστισ"));
  assert.deepEqual(parts.filter((p) => p.mark).map((p) => p.text), ["πίστις"]);
  assert.equal(parts.map((p) => p.text).join(""), "Faith is πίστις in Greek");
});

test("NFD text, Hebrew points and a lunate sigma search like their plain forms (GK-5)", async () => {
  const { searchTokens } = await import("../src/lib/desk-search.mjs");
  const nfc = searchTokens("πίστις");
  assert.deepEqual(searchTokens("πίστις".normalize("NFD")), nfc);
  assert.deepEqual(searchTokens("λόγοϲ"), searchTokens("λόγος"));
  assert.deepEqual(searchTokens("naïve".normalize("NFD")), ["naive"]);
  assert.deepEqual(searchTokens("שָׁלוֹם"), searchTokens("שלום"));
});

test("a count names the kind when every notebook hit is one kind, else the notebook", () => {
  assert.deepEqual(matchNouns([{ kind: "bookmark" }]), ["bookmark match", "bookmark matches"]);
  assert.deepEqual(matchNouns([{ kind: "note" }, { kind: "note" }]), ["note match", "note matches"]);
  assert.deepEqual(matchNouns([{ kind: "footnotePin" }]), ["saved footnote match", "saved footnote matches"]);
  assert.deepEqual(matchNouns([{ kind: "savedPassage" }]), ["saved passage match", "saved passage matches"]);
  assert.deepEqual(matchNouns([{ kind: "note" }, { kind: "bookmark" }]), ["Notebook match", "Notebook matches"]);
  assert.deepEqual(matchNouns([]), ["Notebook match", "Notebook matches"]);
});

test("the notebook group is always headed Notebook, whatever it holds", () => {
  assert.equal(NOTEBOOK_GROUP_TITLE, "Notebook");
});
