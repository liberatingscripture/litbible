// src/scripts/desk/sync/account-notice.js
//
// Two things about a reader's account that were said only on the account's
// home are said on whatever page they are reading (BVJ, 2026-11-25, of
// Claude's mock: "Go with all your recommendations and choices"):
//
//   1. A REQUEST THAT WAITS. A request to delete the account, or to replace
//      its notebook, made by a sign-in that doesn't hold the key waits seven
//      days. The wait protects a reader only if their devices say so. Every
//      pass already asks the account (`status.account.waiting`), so this
//      costs no request. It is told as a stop is told (./stopped-notice.js):
//      the dot in every place a stop's goes, and the notebook's notice bar
//      with the status line's own sentence and "Review," once, and again a
//      day later for as long as the request waits.
//   2. WHAT IS NEW. A device that joined, a sign-in that was handed the
//      notebook's key (the default; step SK4), a new way to open the notebook
//      (a recovery code, a passkey that carries the key), or "End-to-end
//      encryption" turned on or off. A device that joins
//      can read the whole notebook at once, with no wait, so hearing of it
//      soon is the only defense. A dot on the header's account button, and
//      the bar once, with "Review" and "OK." "OK" marks it seen, exactly as
//      the account home's own "OK" does (the `seen` value); a bar that is
//      closed without an answer is not put up again, and the dot stays until
//      the account page's "OK."
//   3. A NOTICE FROM THE SERVICE (the spec's "A notice from the service";
//      the notice's third step, 2026-12-16): the Terms or the privacy policy
//      change, a court or a government demanded this account's information,
//      the account is suspended, or someone got into the service. The
//      account page is where a notice is put in front of the reader, in
//      full, with its link and "OK" (../account/notices.js). A reading page
//      says a line instead, with "Review," once and again a day later for as
//      long as any notice waits unshown, and puts a dot on the header's
//      account button (data-desk-account="notice"). Every pass already asks
//      the account, and the engine carries `notices` on the status, so this
//      costs no request. A notice this browser showed and could not mark
//      (`notices.shown` in ./sync-db.js) is not said again; its mark is sent
//      from here once the session may, at most every fifteen minutes.
//
// "Review" opens the account page, where the request can be canceled, a
// device removed, and a notice read. None of these comes up over a tour, a
// print, a sheet's own page, or another notice (./notice-parts.js), nor on
// the account page, which says all three itself. While the sync is stopped
// the stop is what the page says, and these stand down.
//
// NOT ANNOUNCED HERE: a request this browser's own sign-in made (`mine`), and
// a device this computer approved. The reader did both on this computer.
//
// WHAT IS NEW NEEDS A REQUEST of its own, `GET /devices`, which only the
// account's home made before. It is asked at most every NEWS_EVERY_MS
// (fifteen minutes, as often as a pass asks the account), by whichever page
// is open when it falls due, and once more on a page that finds something
// found earlier and never said. The names are read with the notebook's key
// and kept in memory only: what is stored is ids and times (./sync-db.js,
// "asked" and "news").
//
// THAT READ IS ALSO THIS BROWSER'S CHANCE TO REPLACE A DEAD SPARE KEY (the
// spec's "The service's holder": a device that holds the key and finds the
// notebook's spare key dead makes a new one "at its next chance"). The
// account's model does it (`mendSpareKey`), only where the dead holder's
// card opens as the service's and the service names a key to seal to.
//
// The account's model and its words are imported when a read is due, never
// with the page: src/lib/desk-account.mjs is every key flow the account has.

import { noticeLine, pruneKept, sendShown, unshownNotices } from "../../../lib/desk-notice.mjs";
import { SLOT_EVENT } from "../../../lib/desk-sync-link.mjs";
import {
  ACCOUNT_PAGE,
  NEWS_EVERY_MS,
  REVIEW_WORDS,
  needsReader,
  newsCheckDue,
  newsOutside,
  noticeDay,
  noticesKey,
  shouldTellKey,
  shouldTellWaiting,
  waitingKey,
  waitingOutside,
  waitingSentence,
} from "../../../lib/desk-sync-status.mjs";
import { WAIT_MS, WAIT_TIMES, barFree, keepDots, loadBar, markDots } from "./notice-parts.js";

/** After a read that failed, the next one waits this long: a service that is down isn't asked on every pass. */
const RETRY_MS = 60_000;
/** A mark this browser owes is sent again no more often than this (a session new to the notebook is refused for seven days). */
const MARK_EVERY_MS = NEWS_EVERY_MS;

/** A read that fails for one of these is no surprise, and isn't logged: the next one may well work. */
const EXPECTED = new Set(["AccountRefusal", "AccountStop", "Offline"]);

async function loadAccount() {
  const [model, words] = await Promise.all([import("../../../lib/desk-account.mjs"), import("../../../lib/desk-account-words.mjs")]);
  return {
    readLists: model.readLists,
    mendSpareKey: model.mendSpareKey,
    news: model.news,
    seenIn: model.seenIn,
    newsWords: words.newsWords,
    isSignInNews: words.isSignInNews,
    signInWhere: words.WORDS.handedWhereAway,
    ok: words.WORDS.ok,
  };
}

/**
 * @param {{ status: () => object, subscribe: (fn: (s: object) => void) => () => void,
 *   call: (method: string, path: string, body?: object) => Promise<object>,
 *   keyring: () => Promise<object | null>, device: () => { id: string } | null }} connector
 * @param {{ db: { getAll: (keys: string[]) => Promise<object>, set: (values: object) => Promise<void> },
 *   doc?: Document, win?: Window, nowMs?: () => number, bar?: () => Promise<object>, go?: (href: string) => void,
 *   account?: () => Promise<object>, locale?: string,
 *   setTimer?: (fn: () => void, ms: number) => unknown, clearTimer?: (t: unknown) => void,
 *   log?: (...args: unknown[]) => void }} env
 *   `db` is the sync's storage; `bar` and `account` replace the notice bar's and the account model's loading in tests
 * @returns {() => void} the way to take it off
 */
export function mountAccountNotice(connector, env) {
  const {
    db,
    doc = globalThis.document,
    win = globalThis.window,
    nowMs = () => Date.now(),
    bar: getBar = () => loadBar(doc),
    account: getAccount = loadAccount,
    locale,
    go = (href) => win?.location?.assign(href),
    setTimer = (fn, ms) => setTimeout(fn, ms),
    clearTimer = (t) => clearTimeout(t),
    log = (...args) => console.error("Study Desk sync:", ...args),
  } = env;
  if (!doc?.documentElement) return () => {};

  let off = false;
  let ui = null; // undo-bar.js, once it was needed
  let parts = null; // the account's model and words, once a read was due
  let up = null; // our notice while it may be the one showing: { number, about, key }
  let handled = null; // the waiting request this page has dealt with: said, or found said already
  let unseen = []; // the ids of what is new and not yet marked seen: what the dot stands for
  let fresh = null; // what this page read: { items, lists, own }
  let triedAt = null; // when a read last failed
  let waitingNotices = []; // the ids of the service's notices that wait, unshown, on the account page
  let markedAt = null; // when a mark this browser owed was last sent from here
  let working = false;
  let missed = false;
  let timer = null;
  let waits = 0;

  // The account page says all three itself: its home reads the lists and has its own "OK."
  const onAccountPage = () => Boolean(doc.querySelector("[data-account-page]"));
  const free = () => barFree({ doc, win, ui });
  const day = (iso) => noticeDay(iso, { locale, nowMs: nowMs() });

  function paint(status) {
    const stopped = needsReader(status?.state);
    markDots(doc, "waiting", !stopped && Boolean(waitingOutside(status)));
    markDots(doc, "notice", !stopped && waitingNotices.length > 0 && !onAccountPage());
    markDots(doc, "news", !stopped && unseen.length > 0 && !onAccountPage());
  }

  function takeDown(about) {
    if (!up || (about && up.about !== about)) return;
    // hideUndo does nothing when another notice has taken ours's place.
    ui?.hideUndo(up.number);
    up = null;
  }

  function later() {
    if (off || timer || waits >= WAIT_TIMES) return;
    waits++;
    timer = setTimer(() => {
      timer = null;
      settle(connector.status());
    }, WAIT_MS);
  }

  /** The bar, loaded, when it may come up now; otherwise null, with another try on its way. */
  async function barNow() {
    ui ??= await getBar();
    if (off) return null;
    if (!free()) {
      later();
      return null;
    }
    waits = 0;
    return ui;
  }

  /* ── A request that waits ───────────────────────────────────────────── */

  async function tellWaiting(status) {
    const asked = waitingOutside(status);
    // Kept for a page that runs no sync (keepDots), once a pass has read the account. Not waited for.
    if (status.account) keepDots(db, { waiting: Boolean(asked) });
    if (!asked) {
      takeDown("waiting");
      handled = null;
      // The account answered, and nothing waits: a request made after this is a new thing to say.
      if (status.account && !status.account.waiting) {
        const { asked: kept } = await db.getAll(["asked"]);
        if (kept) await db.set({ asked: undefined });
      }
      return;
    }
    const key = waitingKey(asked);
    if (up?.about === "waiting" && up.key !== key) takeDown("waiting");
    if (handled === key) return;
    // Nothing is recorded on the account page, so the next page still says it.
    if (onAccountPage()) {
      handled = key;
      return;
    }
    const { asked: kept } = await db.getAll(["asked"]);
    if (!shouldTellWaiting(kept, key, nowMs())) {
      handled = key;
      return;
    }
    if (!(await barNow())) return;
    handled = key;
    const number = ui.showChoices(waitingSentence(asked, { day }), [{ label: REVIEW_WORDS, primary: true, onPress: () => go(ACCOUNT_PAGE) }], { onClose: () => {} });
    up = { number, about: "waiting", key };
    await db.set({ asked: { key, at: nowMs() } });
  }

  /* ── A notice from the service ──────────────────────────────────────── */

  /**
   * The notices the service lists for this account are on the status, as
   * the last pass read them. The ones not yet marked shown, and not shown
   * here already, wait on the account page: the dot says so, and the bar
   * once, with "Review." A mark this browser owes (a notice it showed when
   * the session couldn't say so) is sent from here once the session may.
   */
  async function tellNotices(status) {
    const listed = status.account?.notices;
    if (!Array.isArray(listed)) return; // no pass has read the account on this connector yet
    const { notices: kept } = await db.getAll(["notices"]);
    let shown = pruneKept(kept?.shown, listed);
    const now = nowMs();
    // The mark is the account's: once sent from any device, the notice is only listed (141). A kept id is
    // dropped by `pruneKept` above, once a pass lists its notice shown, never by the answer here: what this
    // page shows is read from the last pass's list, and dropping it sooner would show the notice again.
    if (shown.length && status.account.session?.open === true && (markedAt === null || now - markedAt >= MARK_EVERY_MS || now < markedAt)) {
      markedAt = now;
      try {
        await sendShown(connector.call, shown);
      } catch {
        /* no answer: the ids stay, and the next page or the next quarter hour tries again */
      }
      if (off) return;
    }
    if ((kept?.shown ?? []).join() !== shown.join()) await db.set({ notices: { ...(kept ?? {}), shown } });
    const waiting = unshownNotices(listed, shown);
    waitingNotices = waiting.map((notice) => notice.id);
    keepDots(db, { notice: waiting.length > 0 }); // for a page that runs no sync; not waited for
    paint(status);
    if (!waiting.length) {
      takeDown("notice");
      // Every notice was shown: the next one is a new thing to say.
      if (kept?.told) await db.set({ notices: { ...kept, shown, told: undefined } });
      return;
    }
    const key = noticesKey(waitingNotices);
    if (up?.about === "notice" && up.key !== key) takeDown("notice");
    // The account page puts the notices themselves in front of the reader; nothing is recorded, so the next page still says it.
    if (onAccountPage()) return;
    if (!shouldTellKey(kept?.told, key, now)) return;
    if (!(await barNow())) return;
    const number = ui.showChoices(noticeLine(waiting.length), [{ label: REVIEW_WORDS, primary: true, onPress: () => go(ACCOUNT_PAGE) }], { onClose: () => {} });
    up = { number, about: "notice", key };
    await db.set({ notices: { shown, told: { key, at: nowMs() } } });
  }

  /* ── What is new ────────────────────────────────────────────────────── */

  /** Reads who can open the notebook. Null when it can't be read now. */
  async function read(seen) {
    const held = await connector.keyring();
    const device = connector.device();
    if (!held || !device) return null;
    try {
      parts ??= await getAccount();
      let lists = await parts.readLists({ call: connector.call, held });
      lists = (await parts.mendSpareKey?.({ call: connector.call, held, lists })) ?? lists;
      // Before this browser has a list of what its reader knows, everything there is known (the home's own rule).
      if (!Array.isArray(seen)) {
        await db.set({ seen: parts.seenIn(lists) });
        return { items: [], lists, own: device.id };
      }
      const all = parts.news({ lists, seen, own: device.id });
      // Nothing to tell, here or on the account's home: whatever is unseen is this browser's own doing,
      // and is taken as seen (the home's own rule), so a later change made elsewhere is told against it.
      if (!all.length) {
        const now = parts.seenIn(lists);
        if (now.length !== seen.length || now.some((token) => !seen.includes(token))) await db.set({ seen: now });
      }
      return { items: newsOutside(all, device.id), lists, own: device.id };
    } catch (err) {
      if (!EXPECTED.has(err?.name)) log("who can open the notebook couldn’t be read, to say what is new", err);
      return null;
    }
  }

  async function tellNews() {
    if (onAccountPage()) return;
    const { news: kept, seen } = await db.getAll(["news", "seen"]);
    const known = new Set(Array.isArray(seen) ? seen : []);
    let ids = (Array.isArray(kept?.unseen) ? kept.unseen : []).filter((id) => !known.has(id));
    let told = Array.isArray(kept?.told) ? kept.told : [];
    let at = kept?.at;
    const now = nowMs();
    // Something found earlier and never said (the page it was found on had a tour up, or was a sheet's) is read again here.
    const owed = !fresh && ids.some((id) => !told.includes(id));
    if ((newsCheckDue(kept, now) || owed) && (triedAt === null || now - triedAt >= RETRY_MS || now < triedAt)) {
      const found = await read(seen);
      if (off) return;
      if (!found) {
        triedAt = now;
      } else {
        triedAt = null;
        fresh = found;
        ids = found.items.map((item) => item.id);
        told = told.filter((id) => ids.includes(id));
        at = now;
        await db.set({ news: { at, unseen: ids, told } });
      }
    }
    unseen = ids;
    paint(connector.status());

    const items = (fresh?.items ?? []).filter((item) => ids.includes(item.id) && !told.includes(item.id));
    if (!items.length) return;
    if (!(await barNow())) return;
    const { lists, own } = fresh;
    // A sign-in that opened the notebook is followed by where to act on it.
    const where = parts.signInWhere && items.some((item) => parts.isSignInNews?.(item)) ? ` ${parts.signInWhere}` : "";
    const number = ui.showChoices(
      `${items.map((item) => parts.newsWords(item, locale, { own, day })).join(" ")}${where}`,
      [
        { label: REVIEW_WORDS, primary: true, onPress: () => go(ACCOUNT_PAGE) },
        {
          label: parts.ok,
          // The account home's own "OK": everything in the lists is now known to this browser's reader.
          onPress: async () => {
            await db.set({ seen: parts.seenIn(lists) });
            fresh = { ...fresh, items: [] };
            unseen = [];
            paint(connector.status());
          },
        },
      ],
      { onClose: () => {} },
    );
    up = { number, about: "news" };
    await db.set({ news: { at, unseen: ids, told: [...told, ...items.map((item) => item.id)] } });
  }

  /* ── One status at a time ───────────────────────────────────────────── */

  async function once(status) {
    // A stop is what the page says now (./stopped-notice.js), and no pass is asking the account.
    if (needsReader(status.state)) {
      takeDown();
      return;
    }
    await tellWaiting(status);
    if (off) return;
    await tellNotices(status);
    if (off) return;
    await tellNews();
  }

  /** One status at a time; one that arrives meanwhile is dealt with after, from the latest. */
  async function settle(status) {
    if (off) return;
    const state = status?.state;
    if (!state || state === "starting" || state === "syncing") return;
    if (working) {
      missed = true;
      return;
    }
    working = true;
    try {
      await once(status);
    } catch (err) {
      // Taken off meanwhile, as the sync stopped: its storage is closed and refuses, which is no fault.
      if (!off) log("a notice about the account couldn’t be shown", err);
    } finally {
      working = false;
    }
    if (missed) {
      missed = false;
      settle(connector.status());
    }
  }

  const hear = (status) => {
    paint(status);
    settle(status);
  };
  // A tab or a button built late takes its description when the page says a slot is there.
  const repaint = () => paint(connector.status());
  doc.addEventListener(SLOT_EVENT, repaint);
  const stop = connector.subscribe(hear);
  hear(connector.status());

  return () => {
    off = true;
    stop();
    doc.removeEventListener(SLOT_EVENT, repaint);
    if (timer) clearTimer(timer);
    timer = null;
    takeDown();
    markDots(doc, "waiting", false);
    markDots(doc, "notice", false);
    markDots(doc, "news", false);
  };
}
