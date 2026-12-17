// test/desk-notice.test.js
//
// A notice from the service, as a client reads one (src/lib/desk-notice.mjs;
// the notice's third step, 2026-12-16): what counts as a notice, which link
// a client may open, how the words are shown, which notices wait and which
// are listed, what a browser keeps of the ones it showed and couldn't mark,
// and the website's own words around a notice.

import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import {
  MAX_KEPT_IDS,
  MAX_SHOWN_IDS,
  NOTICES_TITLE,
  NOTICE_DOT_WORDS,
  NOTICE_OK,
  NOTICE_TITLE,
  SUSPENDED_LINK,
  SUSPENDED_WORDS,
  keepShown,
  noticeLine,
  noticeLink,
  noticeLinkLabel,
  noticeParagraphs,
  noticeSentence,
  pruneKept,
  readNotice,
  readNotices,
  referenceWords,
  sendShown,
  shownNotices,
  suspendedNotice,
  unshownNotices,
} from "../src/lib/desk-notice.mjs";

const notice = (extra = {}) => ({
  id: "3f9a27c1-0000-4000-8000-000000000001",
  kind: "demand",
  text: "On December 14, 2026, we received a subpoena from the Court, number 12, that requires us to give details about your account.\nWe have to answer by January 4, 2027.",
  link: "/privacy/#privacy-legal",
  posted: "2026-12-14T18:00:00.000Z",
  effective: null,
  significant: false,
  ref: "3F9A-27C1",
  shown: null,
  ...extra,
});

test("a notice is read member by member, and what isn't one is nothing", () => {
  const read = readNotice(notice());
  assert.deepEqual(read, notice());
  // A kind this client doesn't know is kept: it is shown as a plain notice.
  assert.equal(readNotice(notice({ kind: "later" })).kind, "later");
  assert.equal(readNotice(notice({ kind: "later" })).link, "/privacy/#privacy-legal");
  // Members that don't read as the spec spells them are dropped, never kept as they came.
  assert.equal(readNotice(notice({ ref: "3f9a-27c1" })).ref, null);
  assert.equal(readNotice(notice({ posted: "yesterday" })).posted, null);
  assert.equal(readNotice(notice({ shown: 5 })).shown, null);
  assert.equal(readNotice(notice({ effective: "2027-1-2" })).effective, null);
  assert.equal(readNotice(notice({ significant: "yes" })).significant, false);
  assert.equal(readNotice(notice({ significant: true, effective: "2027-01-20" })).effective, "2027-01-20");
  // No id, no kind, no words, or words the service never wrote: no notice.
  for (const broken of [null, "text", {}, notice({ id: "1" }), notice({ kind: "" }), notice({ text: "  " }), notice({ text: "x".repeat(1001) }), notice({ text: "tab\there" })]) {
    assert.equal(readNotice(broken), null, JSON.stringify(broken)?.slice(0, 60));
  }
  assert.equal(readNotice(notice({ text: "x".repeat(1000) })).text.length, 1000, "a thousand characters is the most, and allowed");
  // A list is read the same way, each one or nothing.
  assert.deepEqual(readNotices([notice(), "no", notice({ id: "bad" })]).length, 1);
  assert.deepEqual(readNotices(undefined), []);
  assert.deepEqual(readNotices({}), []);
});

test("a notice's link is a path on this site, or no link at all", () => {
  assert.equal(noticeLink("/privacy/"), "/privacy/");
  assert.equal(noticeLink("/privacy/#privacy-legal"), "/privacy/#privacy-legal");
  assert.equal(noticeLink("/contact/"), "/contact/");
  assert.equal(noticeLink("/release-notes/#2026-12-01_2"), "/release-notes/#2026-12-01_2");
  for (const bad of [null, undefined, "", "privacy", "https://litbible.net/privacy/", "//evil.example/", "/a//b", "/a b", "/a?b=c", "/é", "javascript:alert(1)", `/${"a".repeat(200)}`]) {
    assert.equal(noticeLink(bad), null, String(bad));
  }
  assert.equal(noticeLink(`/${"a".repeat(199)}`), `/${"a".repeat(199)}`, "two hundred characters is the most");
  assert.equal(readNotice(notice({ link: "https://evil.example/" })).link, null, "a notice with such a link is a notice with none");
});

test("the words are shown as they came: a line feed begins a paragraph, and one line holds them all", () => {
  assert.deepEqual(noticeParagraphs("One.\nTwo.\n\n  Three.  \n"), ["One.", "Two.", "Three."]);
  assert.equal(noticeSentence("One.\nTwo."), "One. Two.");
  assert.deepEqual(noticeParagraphs(""), []);
  assert.deepEqual(noticeParagraphs(null), []);
});

test("the words around a notice are the spec's, and the website's own follow the site's conventions", () => {
  assert.equal(NOTICE_TITLE, "A notice from LIT Bible");
  assert.equal(NOTICE_OK, "OK");
  assert.equal(noticeLinkLabel("policy"), "Read the change");
  assert.equal(noticeLinkLabel("demand"), "How we handle a demand");
  assert.equal(noticeLinkLabel("suspended"), "Write to us");
  assert.equal(noticeLinkLabel("breach"), "Read what we know");
  assert.equal(noticeLinkLabel("later"), "Read more", "a kind this client doesn't know");
  assert.equal(referenceWords("3F9A-27C1"), "Reference: 3F9A-27C1");
  assert.equal(SUSPENDED_LINK, "/contact/");
  assert.equal(noticeLine(1), "LIT Bible has put a notice on your account. Choose “Review” to read it.");
  assert.equal(noticeLine(2), "LIT Bible has put 2 notices on your account. Choose “Review” to read them.");
  for (const words of [NOTICE_TITLE, NOTICES_TITLE, NOTICE_DOT_WORDS, SUSPENDED_WORDS, noticeLine(1), noticeLine(3), ...["policy", "demand", "suspended", "breach", "x"].map(noticeLinkLabel)]) {
    assert.ok(words.length > 0);
    assert.doesNotMatch(words, /["'—]/, `${words}: curly quotes only, and no em dash`);
  }
  // The website's words for a suspension with no notice say where the notebook is, and that the account can still go (152).
  assert.match(SUSPENDED_WORDS, /still in this browser/);
  assert.match(SUSPENDED_WORDS, /still delete your account\.$/);
  assert.match(SUSPENDED_WORDS, /^This account is suspended, so your notebook has stopped syncing\./);
});

test("a notice waits until it is marked shown, or shown here; after that it is only listed", () => {
  const a = notice();
  const b = notice({ id: randomUUID(), kind: "policy", ref: null, link: "/privacy/", effective: "2027-01-20" });
  const c = notice({ id: randomUUID(), kind: "breach", shown: "2026-12-15T10:00:00.000Z" });
  assert.deepEqual(unshownNotices([a, b, c]).map((n) => n.id), [a.id, b.id]);
  assert.deepEqual(shownNotices([a, b, c]).map((n) => n.id), [c.id]);
  // Shown here and not yet marked: the browser keeps the id, and the notice is listed, not put up again.
  assert.deepEqual(unshownNotices([a, b, c], [a.id]).map((n) => n.id), [b.id]);
  assert.deepEqual(shownNotices([a, b, c], [a.id]).map((n) => n.id), [a.id, c.id]);
  assert.deepEqual(unshownNotices([a, "junk"]).map((n) => n.id), [a.id], "what isn't a notice is neither");
  assert.equal(suspendedNotice([a, notice({ id: randomUUID(), kind: "suspended", link: "/contact/" })]).kind, "suspended");
  assert.equal(suspendedNotice([a]), null);
});

test("what a browser keeps of the notices it showed: each id once, bounded, and dropped once the service lists it shown", () => {
  assert.equal(MAX_KEPT_IDS, 50);
  assert.deepEqual(keepShown(undefined, ["a"]), ["a"]);
  assert.deepEqual(keepShown(["a"], ["a", "b"]), ["a", "b"]);
  const many = Array.from({ length: 60 }, (_, i) => `id-${i}`);
  const kept = keepShown(many.slice(0, 55), many.slice(55));
  assert.equal(kept.length, MAX_KEPT_IDS);
  assert.equal(kept.at(-1), "id-59", "the newest are kept");
  assert.equal(kept[0], "id-10", "the oldest go");
  const a = notice();
  const shown = notice({ id: randomUUID(), shown: "2026-12-15T10:00:00.000Z" });
  assert.deepEqual(pruneKept([a.id, shown.id, "gone"], [a, shown]), [a.id, "gone"], "a mark the service holds is nothing to send; an id it doesn't list stays");
  assert.deepEqual(pruneKept(undefined, [a]), []);
});

test("saying a notice was shown: at most twenty ids, the answer's list on a yes, the refusal's word on a no", async () => {
  assert.equal(MAX_SHOWN_IDS, 20);
  const sent = [];
  const ok = async (method, path, body) => {
    sent.push({ method, path, body });
    return { status: 200, body: { notices: [notice({ shown: "2026-12-16T10:00:00.000Z" }), "junk"] } };
  };
  const ids = Array.from({ length: 25 }, () => randomUUID());
  const answer = await sendShown(ok, ids);
  assert.deepEqual(sent[0], { method: "POST", path: "/notices/shown", body: { ids: ids.slice(0, 20) } });
  assert.equal(answer.ok, true);
  assert.equal(answer.notices.length, 1, "the list is read as any list is");
  assert.equal(answer.notices[0].shown, "2026-12-16T10:00:00.000Z");
  assert.deepEqual(await sendShown(ok, []), { ok: true, notices: null }, "nothing to send sends nothing");
  assert.equal(sent.length, 1);
  const refused = async () => ({ status: 403, body: { error: "not_open", kid: 1 } });
  assert.deepEqual(await sendShown(refused, [ids[0]]), { ok: false, word: "not_open", status: 403 });
  const odd = async () => ({ status: 200, body: { error: "error" } });
  assert.equal((await sendShown(odd, [ids[0]])).ok, false, "a 200 that carries an error is no yes");
  const dead = async () => {
    throw new Error("Offline");
  };
  await assert.rejects(sendShown(dead, [ids[0]]), /Offline/, "no answer is the caller's to keep the ids for");
});
