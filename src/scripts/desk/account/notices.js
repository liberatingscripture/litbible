// src/scripts/desk/account/notices.js
//
// The service's notices on the account page (the spec's "A notice from the
// service"; the notice's third step, 2026-12-16). An account keeps no name
// and no email address, so a notice is the one way LIT Bible can tell a
// reader of a changed policy, a legal demand for their account's
// information, a suspension, or a break-in. The service lists them in
// `GET /account`; what each is, and how one is read, is
// src/lib/desk-notice.mjs.
//
// THE ACCOUNT PAGE IS WHERE A NOTICE IS PUT IN FRONT OF THE READER: each one
// not yet marked shown, in full, with its link and one button, "OK," above
// the account's status (`noticesBox`). "OK" is what "shown" means (141): it
// sends `POST /notices/shown`, and the mark is the account's, so no other
// device puts that notice up again. Where the session may not send it yet
// (not open, or new to the notebook for seven days) or there was no answer,
// the id is kept in the sync's storage ("notices" in ../sync/sync-db.js) so
// this browser shows the notice no more, and the mark goes once it may
// (../sync/account-notice.js sends it, at most every fifteen minutes). A
// notice that is marked, or kept, is only listed, under "Notices from LIT
// Bible" (`noticesList`), for as long as the service lists it: a reader who
// put a notice away can read it again for 90 days.
//
// It imports no encryption, so the account's basics on a phone (./page.js)
// show the notices too. A phone's session is never open on an account with
// a notebook, so there "OK" keeps the id and the mark waits for a device
// that can send it; a `demand` notice is never listed to such a session (140).
//
// The words around a notice are the spec's ("The words of each"), which BVJ
// took as written on 2026-12-14; what the website adds is in desk-notice.mjs.

import { dayWords } from "../../../lib/desk-account-words.mjs";
import { NOTICES_TITLE, NOTICE_OK, NOTICE_TITLE, keepShown, noticeLinkLabel, noticeParagraphs, pruneKept, referenceWords, sendShown, shownNotices, unshownNotices } from "../../../lib/desk-notice.mjs";
import { button, h, section } from "./ui.js";

/** The ids this browser showed and couldn't yet mark, pruned of those the service now lists as shown. `listed` is the account's `notices`. */
export async function keptShown(db, listed) {
  const kept = await db.get("notices");
  const shown = pruneKept(kept?.shown, listed);
  if ((kept?.shown ?? []).join() !== shown.join()) await db.set({ notices: { ...(kept ?? {}), shown } });
  return shown;
}

/** Keeps `ids` as shown here and not yet marked. */
async function keep(db, ids) {
  const kept = (await db.get("notices")) ?? {};
  await db.set({ notices: { ...kept, shown: keepShown(kept.shown, ids) } });
}

/** A notice's words, as they came: each line feed begins a paragraph, and nothing in them is a link. */
const words = (notice) => noticeParagraphs(notice.text).map((text) => h("p", { class: "account__notice-words", text }));

/** The notice's link, a path on this site, or null where it has none. */
const linkOf = (notice) => (notice.link ? h("a", { class: "account__more", href: notice.link, text: noticeLinkLabel(notice.kind) }) : null);

/**
 * The notices to put in front of the reader, or null when none waits.
 * `listed` is the account's `notices` as `GET /account` answered them;
 * `kept` the ids this browser showed already (`keptShown`); `after` runs
 * once a notice is put away, to draw the screen again.
 */
export function noticesBox(ctx, { listed, kept, after }) {
  const waiting = unshownNotices(listed, kept);
  if (!waiting.length) return null;
  let n = 0;
  const boxes = waiting.map((notice) => {
    const id = `account-notice-${notice.id.slice(0, 8)}-${++n}`;
    const ok = button(
      ctx.ui,
      NOTICE_OK,
      async () => {
        // "Shown" is this press. The service marks the notice for the account; where it can't take the mark
        // yet, or didn't answer, this browser keeps the id and shows the notice no more.
        let marked = false;
        try {
          const sent = await sendShown(ctx.call, [notice.id]);
          marked = sent.ok && !(sent.notices ?? []).some((listed) => listed.id === notice.id && listed.shown === null);
        } catch {
          /* no answer: kept below */
        }
        if (!marked) await keep(ctx.db, [notice.id]);
        // A pass now hears the notice listed as shown, so the dot a page that runs no sync shows from what
        // the last pass kept (`dots`, ../sync/sync-db.js) goes as the reader leaves, not fifteen minutes on.
        ctx.S.connector?.syncNow?.();
        await after();
      },
      { kind: "primary" },
    );
    return h(
      "div",
      { class: "account__notice account__notice--service", role: "group", "aria-labelledby": id },
      h("h3", { id, class: "account__notice-title", text: NOTICE_TITLE }),
      ...words(notice),
      notice.ref ? h("p", { class: "account__notice-meta", text: referenceWords(notice.ref) }) : null,
      h("div", { class: "account__actions" }, ok, linkOf(notice)),
    );
  });
  return h("div", { class: "account__notices" }, boxes);
}

/**
 * The notices the reader has put away, listed while the service lists them,
 * or null when there are none: the words, when each was posted, its
 * reference, and its link. A section of the account's home, and of the
 * basics on a phone.
 */
export function noticesList(ctx, { listed, kept }) {
  const read = shownNotices(listed, kept);
  if (!read.length) return null;
  const items = read.map((notice) => {
    const meta = [notice.posted ? `Posted ${dayWords(notice.posted, ctx.locale)}` : null, notice.ref ? referenceWords(notice.ref) : null].filter(Boolean).join(" · ");
    return h("li", { class: "account__item account__notice-read" }, ...words(notice), meta ? h("p", { class: "account__hint", text: meta }) : null, linkOf(notice));
  });
  return section(NOTICES_TITLE, h("ul", { class: "account__list" }, items));
}
