// src/lib/desk-notice.mjs
//
// A notice from the service, as a client reads one (STUDY-DESK-ENCRYPTION.md,
// "The service's interface": "A notice from the service"; the notice's third
// step, the website's, 2026-12-16). An account keeps no name and no email
// address, so a notice is the one way LIT Bible can tell a reader that the
// Terms or the privacy policy change, that a court or a government demanded
// their account's information, that their account is suspended, or that
// someone got into the service. The service lists them in `GET /account`
// (`notices`, oldest first) and a client says one was shown with
// `POST /notices/shown`.
//
// Pure, and it imports nothing, so the sync's status line, the notices on a
// reading page, and the account page all read a notice the same way, and
// the words are tested without a browser. Three rules of the spec it holds:
//
//   - A NOTICE'S WORDS ARE TEXT. `text` is shown as it comes, a line feed
//     beginning a new paragraph; nothing in it is read as HTML or Markdown,
//     and nothing in it becomes a link (139, 153).
//   - A NOTICE OPENS ONE ADDRESS AT MOST, AND ONLY ON litbible.net. `link`
//     is a path, checked here before it is used as one: it starts with one
//     `/`, never holds two together, and holds only the characters the spec
//     allows. Anything else is no link.
//   - A NOTICE ASKS FOR NOTHING. A client shows its words, its link, and one
//     button, "OK"; pressing it is what "shown" means (141).
//
// The words around a notice (its title, the link's label by kind, the
// reference line) are the spec's, "The words of each," which BVJ took as
// written on 2026-12-14 and BDR confirmed on 2026-12-15. The website's own
// sentences here are Claude's (2026-12-16), for BVJ to approve: the line a
// reading page says, what a dotted button says to a screen reader, and the
// words for a suspended account whose notice is missing (the spec's 152).

/** The kinds the spec names. A kind a client doesn't know is shown as a plain notice. */
export const NOTICE_KINDS = Object.freeze(["policy", "demand", "suspended", "breach"]);

/** The sheet's title, its one button, and each kind's link label (the spec's "The words of each"). */
export const NOTICE_TITLE = "A notice from LIT Bible";
export const NOTICE_OK = "OK";
const LINK_LABELS = Object.freeze({ policy: "Read the change", demand: "How we handle a demand", suspended: "Write to us", breach: "Read what we know" });
export const noticeLinkLabel = (kind) => LINK_LABELS[kind] ?? "Read more";

/** "Reference: 3F9A-27C1", under a notice to one account. */
export const referenceWords = (ref) => `Reference: ${ref}`;

/** The heading over the notices a reader has put away, where the account page lists them. */
export const NOTICES_TITLE = "Notices from LIT Bible";

/**
 * The line a reading page says once a notice is waiting on the account page,
 * with "Review" (the spec: "a line wherever a reading page already tells of a
 * new device"). The words are not the notice's own: a reading page's bar is
 * small, and the account page is where a notice is put in front of the
 * reader in full, with its link and "OK."
 */
export const noticeLine = (count) =>
  count === 1 ? "LIT Bible has put a notice on your account. Choose “Review” to read it." : `LIT Bible has put ${count} notices on your account. Choose “Review” to read them.`;

/** What the dot on the header's account button means, to a screen reader, while a notice waits. */
export const NOTICE_DOT_WORDS = "A notice from LIT Bible";

/**
 * The website's own words for a suspended account whose refusal carries no
 * notice (the spec's 152: only a database edited by hand makes one). The
 * suspended notice's own words say the same of the Notebook.
 */
export const SUSPENDED_WORDS = "This account is suspended, so your Notebook has stopped syncing. Your Notebook is still in this browser, and you can still delete your account.";

/** Where "Write to us" leads for a suspension with no notice: the suspended notice's own link. */
export const SUSPENDED_LINK = "/contact/";

/** The most ids one POST /notices/shown carries (the spec's "Saying it was shown"). */
export const MAX_SHOWN_IDS = 20;

/** The longest `text` the service writes, in UTF-16 units; anything longer is no notice of the service's. */
export const MAX_TEXT_CHARS = 1000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const LINK = /^\/[A-Za-z0-9/_.#-]{0,199}$/;
const REF = /^[0-9A-F]{4}-[0-9A-F]{4}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** A control character other than a line feed, which the spec allows nowhere in a notice. */
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0009\u000b-\u001f\u007f]/;

/**
 * A notice's link as a client may open it: the path itself, or null for
 * anything that isn't a path on litbible.net as the spec spells one. A link
 * never holds two slashes together (153), so a browser can't read one as an
 * address on another host.
 */
export function noticeLink(link) {
  if (typeof link !== "string" || !LINK.test(link) || link.includes("//")) return null;
  return link;
}

/**
 * A notice, read from an answer: its members checked and the rest dropped.
 * Null where what came isn't a notice (no id, no kind, no words, or words
 * the service would never have written). A kind this client doesn't know is
 * kept: it is shown as a plain notice (the spec).
 */
export function readNotice(raw) {
  if (!raw || typeof raw !== "object") return null;
  const { id, kind, text } = raw;
  if (typeof id !== "string" || !UUID.test(id) || typeof kind !== "string" || !kind) return null;
  if (typeof text !== "string" || !text.trim() || text.length > MAX_TEXT_CHARS || CONTROL.test(text)) return null;
  const ref = typeof raw.ref === "string" && REF.test(raw.ref) ? raw.ref : null;
  const posted = typeof raw.posted === "string" && Number.isFinite(Date.parse(raw.posted)) ? raw.posted : null;
  const shown = typeof raw.shown === "string" && Number.isFinite(Date.parse(raw.shown)) ? raw.shown : null;
  const effective = typeof raw.effective === "string" && DAY.test(raw.effective) ? raw.effective : null;
  return { id, kind, text, link: noticeLink(raw.link), posted, effective, significant: raw.significant === true, ref, shown };
}

/** Every notice in a list that reads as one, in the list's order. An answer with no list is none. */
export const readNotices = (list) => (Array.isArray(list) ? list.map(readNotice).filter(Boolean) : []);

/** The paragraphs of a notice's words: a line feed begins one, and blank lines are nothing. */
export const noticeParagraphs = (text) =>
  String(text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** A notice's words as one line, for a place that holds one (the status line, the bar). */
export const noticeSentence = (text) => noticeParagraphs(text).join(" ");

/** The `suspended` notice among an account's, read, or null. */
export const suspendedNotice = (notices) => readNotices(notices).find((notice) => notice.kind === "suspended") ?? null;

/* ── Which notices wait, and what this browser keeps ────────────────────── */

// A notice whose `shown` is null is put in front of the reader once, the first
// time the client is open and signed in after reading it; one whose `shown` is
// set is only listed, until the service stops listing it (the spec, "How a
// client gets it"). A browser that showed a notice and could not mark it (a
// session that isn't open, or is new to the notebook, or no answer) keeps the
// id for itself, shows the notice no more, and sends the mark once it may
// (141). `kept` below is that list of ids (sync/sync-db.js, "notices").

/** How many ids a browser keeps of notices it showed and couldn't mark: enough for years of notices, bounded. */
export const MAX_KEPT_IDS = 50;

/** The notices to put in front of the reader: listed, not marked shown, and not shown here already. */
export const unshownNotices = (notices, kept = []) => readNotices(notices).filter((notice) => notice.shown === null && !kept.includes(notice.id));

/** The notices to list as read: marked shown by any device, or shown here and not yet marked. */
export const shownNotices = (notices, kept = []) => readNotices(notices).filter((notice) => notice.shown !== null || kept.includes(notice.id));

/** `kept` with `ids` added, each once, the oldest dropped past MAX_KEPT_IDS. */
export function keepShown(kept, ids) {
  const next = [...new Set([...(Array.isArray(kept) ? kept : []), ...ids])];
  return next.slice(Math.max(0, next.length - MAX_KEPT_IDS));
}

/**
 * `kept` without the ids the service now lists as shown: the mark is the
 * account's, so once any device has sent it there is nothing left to send.
 * An id the service doesn't list stays, since a `demand` notice is listed
 * only for an open session and would be shown twice if forgotten meanwhile.
 */
export function pruneKept(kept, notices) {
  const marked = new Set(readNotices(notices).filter((notice) => notice.shown !== null).map((notice) => notice.id));
  return (Array.isArray(kept) ? kept : []).filter((id) => !marked.has(id));
}

/**
 * Sends the mark for `ids` (at most MAX_SHOWN_IDS of them). `call` is the
 * service as sync/service.js carries it: `{ status, body }`, or it throws
 * when there is no answer. Resolves `{ ok: true, notices }` with the list as
 * the service then lists it, or `{ ok: false, word }` with the refusal's word
 * (`not_open`, `not_allowed`, `sign_in`, `suspended`…), for the caller to
 * keep the ids and send them again once the session may.
 */
export async function sendShown(call, ids) {
  const sending = ids.slice(0, MAX_SHOWN_IDS);
  if (!sending.length) return { ok: true, notices: null };
  const res = await call("POST", "/notices/shown", { ids: sending });
  if (res?.status === 200 && res.body && typeof res.body === "object" && typeof res.body.error !== "string") {
    return { ok: true, notices: readNotices(res.body.notices) };
  }
  return { ok: false, word: typeof res?.body?.error === "string" ? res.body.error : "error", status: res?.status ?? 0 };
}
