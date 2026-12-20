// src/scripts/desk/account/page.js
//
// The account page (the plan's step 4h): /account/, /account/connect/, and
// the box on /delete-account/. src/scripts/account-gate.js imports this
// file, dynamically, only where accounts are open in this browser or the
// Study Desk is on; nobody else downloads it.
//
// WHAT THIS FILE IS, AND WHAT IT LEAVES TO ./notebook.js. Everything here
// works on any device and holds no key: signing in, making an account,
// reading the account, the request that waits seven days, deleting, signing
// out. It imports no encryption (test/desk-sync-gate.test.js holds that), so
// a phone's browser, which never holds a notebook, loads only this. On a
// computer with the Study Desk on it also loads ./notebook.js, which does
// everything that touches the notebook's key: setting up, joining, the
// devices, the recovery code, where the key lives, and syncing.
//
// WHERE A SIGN-IN IS KEPT. A browser that is linked to a notebook keeps its
// session where the sync does (../sync/sync-db.js, "token"). One that is
// signed in and not linked (mid-setup, or a phone that asked to delete its
// account and may come back to cancel) keeps `{ v, service, token, expires,
// way, rpId }` in the same database under "account". Nothing of a passkey's
// PRF output is ever kept: it stays in memory for the one step that uses it.
//
// THE SIGN-IN SCREEN (step SK4). Apple and Google lead it once each is on,
// and "Sign in with a passkey" is a quieter third; until then the passkey's
// buttons are the screen's own. One sentence sits directly above the
// buttons wherever they show, with the Terms of Use and the Privacy Policy
// as links (Fable's research, STUDY-DESK-LEGAL-RESEARCH.md, question 4).

import { ACCOUNT_PATH, HELP_COPIES, HELP_KEPT, PRIVACY_HREF, TERMS_HREF, WORDS, madeNewGoneWords, madeNewWords, signedInWords, waitingWords } from "../../../lib/desk-account-words.mjs";
import {
  AccountRefusal,
  addProviderWay,
  cancelWaiting,
  deleteAccount,
  deletesAtOnce,
  endSession,
  newUntil,
  readAccount,
  signInChallenge,
  signInWays,
  signInWithPasskey,
  signInWithProvider,
  signUpWithPasskey,
} from "../../../lib/desk-account-session.mjs";
import { PROVIDERS, PROVIDER_CLIENTS, answersKept, anyClient, authorizeAddress, keptLapsed, offered, readReturn, returnAddress } from "../../../lib/desk-account-providers.mjs";
import { passkeysHere } from "../../../lib/desk-passkey.mjs";
import { SERVICES, allowedService, peekLink } from "../../../lib/desk-sync-link.mjs";
import { createApi } from "../sync/service.js";
import { openSyncDb } from "../sync/sync-db.js";
import { keptShown, noticesBox, noticesList } from "./notices.js";
import { askInPlace, button, h, providerButton, screens } from "./ui.js";

/** The code a scanned or followed link carries after its `#` (`#a=<16 characters>`), or null. Nothing after a `#` is ever sent. */
export function codeInHash(hash) {
  const m = /^#a=([0-9A-Za-z-]{16,24})$/.exec(String(hash ?? ""));
  return m ? m[1] : null;
}

/**
 * Starts the page in `root`. Resolves to null where accounts aren't open
 * (the page's own note stays), else to the page's context, which tests read.
 *
 * @param {{ root?: Element, open?: "production" | "preview" | "local" | null, env?: object }} [options]
 *   `open` is the service this page's address signs in to, a key of SERVICES
 *   (account-gate.js reads it), or null where accounts are closed there. `env` replaces
 *   the browser's parts in tests: fetch, credentials, idb, pageOrigin,
 *   userAgent, setTimer, clearTimer, random, turnstile, and `sync` (handed
 *   to ../sync/start.js).
 */
/**
 * The service as a branch's preview draws it (pageService's "look"): every way to sign in on, no
 * check that a reader is a person, and every other step refused with `look_only`, which
 * failureWords says as WORDS.lookOnly. It answers in place of fetch, so nothing is sent anywhere.
 */
export async function lookFetch(url, init = {}) {
  const ways = `${init.method ?? "GET"} ${new URL(url).pathname}` === "GET /sign-in";
  const body = ways ? { ways: [...PROVIDERS], turnstile: null } : { error: "not_allowed", reason: "look_only" };
  return new Response(JSON.stringify(body), { status: ways ? 200 : 403, headers: { "Content-Type": "application/json" } });
}

export async function start({ root = document.querySelector("[data-account-page]"), open = null, env = {} } = {}) {
  if (!root) return null;
  const win = env.win ?? window;
  const doc = win.document;
  const kind = root.getAttribute("data-account-page") || "account";
  const desk = doc.documentElement.dataset.desk === "on";
  const pageOrigin = env.pageOrigin ?? win.location.origin;
  const idb = env.idb ?? globalThis.indexedDB;
  if (!idb) return null;

  // A browser that is linked uses its link's service, whatever the switch says.
  const link = desk ? await peekLink({ idb }) : null;
  // A branch's preview shows the look (BVJ, 2026-12-18): no service takes that address, so lookFetch
  // stands in for one and nothing leaves the page.
  const look = open === "look" && !link;
  const service = look ? SERVICES.preview : allowedService(link ? link.service : open ? SERVICES[open] : null, pageOrigin);
  if (!service) return null;
  const send = look ? lookFetch : env.fetch;

  // A link that carries a code: read it and take it out of the address before anything else runs.
  let pendingCode = null;
  if (kind === "connect") {
    pendingCode = codeInHash(win.location.hash);
    try {
      win.history.replaceState(null, "", win.location.pathname + win.location.search);
    } catch {
      /* the address stays; the code is still never sent */
    }
  }

  // What Apple or Google sent back after the `#`: read and taken out of the address the same way.
  const back = kind === "connect" ? null : readReturn(win.location.hash);
  if (back) {
    try {
      win.history.replaceState(null, "", win.location.pathname + win.location.search);
    } catch {
      /* the address stays; nothing after a `#` is sent */
    }
  }

  doc.documentElement.setAttribute("data-account", "open");
  /**
   * Draws the header's account entry again. desk-gate.js draws it where the stamp was there before
   * paint; where it wasn't (a linked browser with the switch off, or a preview's look opened just
   * now), the entry would keep its room and show nothing. notebook.js calls this too, when it links
   * this browser or stops syncing in it, and this page when its own sign-in is kept or dropped, which
   * is what the header reads where Study isn't (BVJ, 2026-12-19: a phone or a tablet “should be able
   * to tell if the device is signed in or not”).
   */
  const header = () => {
    if (!doc.querySelector("[data-account-entry]")) return;
    import("./header-entry.js").then(
      (entry) => entry.start({ doc, idb }),
      () => {
        for (const entry of doc.querySelectorAll("[data-account-entry]:not([data-account-state])")) entry.setAttribute("data-account-state", "out");
      },
    );
  };
  header();
  const ui = screens(root, env.log ? { log: env.log } : {});
  ui.show(h("p", { class: "account__loading", text: WORDS.loading }));

  const db = await openSyncDb({ idb });
  const door = createApi({ service, signIn: true, fetch: send, pageOrigin }).call;

  /** What the page knows. `passkey` holds a PRF output for one step and is never stored. */
  const S = { kind, desk, service, link, session: null, join: null, passkey: null, account: null, ways: null, connector: null, store: null, nb: null, pendingCode };
  const sessionCall = createApi({ service, token: () => S.session?.token ?? null, fetch: send, pageOrigin }).call;
  /** The service, with this browser's sign-in: the page's own while it has one, else the sync's. */
  const call = (method, path, body) => (S.session || !S.connector ? sessionCall(method, path, body) : S.connector.call(method, path, body));
  const credentials = () => env.credentials ?? win.navigator.credentials;
  const canPasskey = () => env.credentials != null || passkeysHere(win);
  const locale = env.locale;
  /** A screen's heading. On /delete-account/ the box sits under the page's own h2, so its headings are a level down. */
  // A screen whose heading repeats the page's own (“Your account” under “Your account”) keeps it for a
  // screen reader and for focus, and doesn't draw it twice.
  const pageTitle = doc.querySelector(".account-page__title")?.textContent.trim() ?? null;
  const title = (text) => h(kind === "delete" ? "h3" : "h2", { class: text === pageTitle ? "account__title sr-only" : "account__title", text });

  const ctx = { S, ui, db, door, call, env, win, doc, credentials, locale, title, refresh, route, signIn, showSignedOut, basicsParts, madeNewPart, forget, providers, leaveFor, header };

  /* ── The account, read ─────────────────────────────────────────────── */

  /** Reads the account. A sign-in the service no longer knows is forgotten here, and `S.account` is null. */
  async function refresh() {
    S.account = null;
    if (!S.session && !S.connector) return null;
    try {
      S.account = await readAccount(call);
    } catch (error) {
      if (!(error instanceof AccountRefusal) || !error.is("sign_in")) throw error;
      if (S.session) await forget();
    }
    return S.account;
  }

  /** Drops the page's own sign-in, in memory and in storage. */
  async function forget() {
    S.session = null;
    S.passkey = null;
    await db.set({ account: undefined });
    header();
  }

  /**
   * The header's “Sign out” is a link to #sign-out (header-entry.js), which notebook.js answers with
   * its question. Where it isn't (a phone, a tablet), signing out loses nothing, so the basics' own
   * “Sign out” is the question: true once, for the screen to bring it into view with focus, and the
   * address loses its mark.
   */
  function signOutAsked() {
    if (S.nb || kind === "delete" || win.location.hash !== "#sign-out") return false;
    try {
      win.history.replaceState(win.history.state, "", win.location.pathname + win.location.search);
    } catch {
      /* the address keeps its mark; the button takes focus all the same */
    }
    return true;
  }

  /* ── Which screen ──────────────────────────────────────────────────── */

  async function route(note) {
    try {
      if (S.connector && !S.session) {
        if (kind === "delete") return await showBasics(note);
        return await S.nb.showHome(ctx, note);
      }
      if (!S.session || !S.account) return showSignedOut(note);
      if (S.nb && kind !== "delete") return await S.nb.showNext(ctx);
      return await showBasics(note);
    } catch (error) {
      // A screen that couldn't be drawn (no answer from the service, most often) is said, with a way to try again.
      showProblem(error);
      return undefined;
    }
  }

  function showProblem(error) {
    ui.show([title(kind === "delete" ? WORDS.deleteTitle : WORDS.basicsTitle), h("div", { class: "account__actions" }, button(ui, WORDS.tryAgain, async () => {
      await refresh();
      await route();
    }, { kind: "primary" }))]);
    ui.fail(error);
  }

  /* ── Signed out ────────────────────────────────────────────────────── */

  const prf = async () => (S.nb ? S.nb.prfBytes() : undefined);

  async function took(got) {
    S.passkey = got.passkey ?? null;
    S.session = { v: 1, service, token: got.token, expires: got.expires ?? null, way: got.way ?? null, rpId: got.passkey?.rpId ?? null };
    // A sign-in with Apple or Google that made the account says so, kept with it so a reload still offers
    // "I already have an account" (madeNewPart).
    if (got.created === true) S.session.created = true;
    if (S.connector && S.nb.takesSession(ctx)) {
      // The same browser, signed in again: the sync takes the session and carries on.
      await S.connector.setSession(got.token);
      S.session = null;
    } else {
      await db.set({ account: S.session });
      header();
    }
    await refresh();
    await route();
  }

  async function signIn() {
    const got = await signInWithPasskey({ call: door, credentials: credentials(), prfInput: await prf() });
    await took(got);
  }

  async function signUp(slot) {
    S.ways ??= await signInWays(door);
    let token;
    if (S.ways.turnstile) {
      const { humanCheck } = await import("./turnstile.js");
      token = await humanCheck({ siteKey: S.ways.turnstile, slot, win, run: env.turnstile });
    }
    const got = await signUpWithPasskey({ call: door, credentials: credentials(), prfInput: await prf(), turnstile: token });
    await took(got);
  }

  /* ── Apple and Google ──────────────────────────────────────────────────
     Off until the website has a client id for each (../../../lib/desk-account-providers.mjs,
     which says how the flow goes). With none, `providers()` answers [] without asking the
     service anything, so nothing below runs. */

  const clients = env.providerClients ?? PROVIDER_CLIENTS;
  const SIGN_IN_WITH = { apple: WORDS.signInApple, google: WORDS.signInGoogle };

  /** The providers to offer on this page: on at the service, and with a client id here. */
  async function providers() {
    if (!anyClient(clients) || !returnAddress(win.location)) return [];
    S.ways ??= await signInWays(door);
    return offered(S.ways.ways, clients);
  }

  /**
   * Sends the reader to a provider's own sign-in page, keeping what its answer must match:
   * the service's challenge (the token's `nonce`) and a random `state`. `purpose` is
   * "signIn", or "way" to add the provider to an account that is already signed in.
   */
  async function leaveFor(provider, purpose) {
    const redirect = returnAddress(win.location);
    const { challenge } = await signInChallenge(door);
    const bytes = env.random ? env.random(16) : crypto.getRandomValues(new Uint8Array(16));
    const state = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    await db.set({ provider: { v: 1, provider, purpose, challenge, state, redirect, service, at: Date.now() } });
    (env.go ?? ((href) => win.location.assign(href)))(authorizeAddress(provider, { client: clients[provider], redirect, challenge, state }));
  }

  /** Finishes what a provider's answer began, and shows where it led. What was kept for it is used once. */
  async function comeBack() {
    const kept = await db.get("provider");
    await db.set({ provider: undefined });
    let note = null;
    let failed = null;
    if (!answersKept(back, kept, { service })) note = WORDS.providerStale;
    else if (back.error) note = WORDS.providerCanceled;
    else {
      const answer = { provider: kept.provider, challenge: kept.challenge, idToken: back.idToken, code: back.code, redirect: kept.redirect };
      try {
        if (kept.purpose === "way") {
          await addProviderWay({ call, ...answer });
          note = WORDS.wayAdded;
        } else {
          return await took(await signInWithProvider({ call: door, ...answer }));
        }
      } catch (error) {
        failed = error;
      }
    }
    await refresh();
    await route(note);
    if (failed) ui.fail(failed);
    return undefined;
  }

  function showSignedOut(note) {
    const can = canPasskey();
    const check = h("div", { class: "account__check", hidden: true });
    // Everything from the buttons down is drawn at once, when the ways to sign in are known, so no button
    // moves after a reader has seen it.
    const ways = h("div", { class: "account__ways" });
    const draw = (list) => {
      const parts = [];
      // The one sentence above the buttons, wherever they show.
      if (list.length || can) {
        parts.push(
          h(
            "p",
            { class: "account__agree" },
            `${WORDS.agreeBefore} `,
            h("a", { href: TERMS_HREF, text: WORDS.agreeTerms }),
            ` ${WORDS.agreeMiddle} `,
            h("a", { href: PRIVACY_HREF, text: WORDS.agreePrivacy }),
            ` ${WORDS.agreeAfter}`,
          ),
        );
      }
      // Apple and Google first; they need no passkey, each drawn by its company's own rules (rule 19).
      // "Sign in with a passkey" is the quieter one after them, tinted, so signing in has no filled
      // button, with Apple and Google on or not (Featherboa, AC-06 and AC-07). The ways in are one
      // column at one width and the site's button size (BVJ, 2026-12-18, layout B); "Create account,"
      // which makes a passkey, goes under them on one line after "Don't have an account?", with its note,
      // which says that Apple and Google make an account themselves wherever they show.
      const providers = list.map((provider) => providerButton(ui, provider, SIGN_IN_WITH[provider], () => leaveFor(provider, "signIn")));
      const passkey = can ? button(ui, WORDS.signInPasskey, signIn, { kind: "tinted" }) : null;
      if (providers.length || passkey) parts.push(h("div", { class: "account__ways-in" }, providers, passkey));
      if (can) {
        if (kind !== "delete") {
          // One line, the question and a tinted button beside it (BVJ, 2026-12-19: plain was too easy to miss).
          parts.push(
            h("div", { class: "account__create" }, h("span", { class: "account__lead", text: WORDS.createLead }), button(ui, WORDS.create, () => signUp(check), { kind: "tinted" })),
            check,
            h("p", { class: "account__hint", text: providers.length ? WORDS.createNoteWays : WORDS.createNote }),
          );
        }
      } else {
        parts.push(h("p", { class: "account__note", text: WORDS.noPasskeys }));
      }
      // "No account" is plainly a choice (BVJ, 2026-11-24), said where the notebook is: a computer with the desk on.
      if (kind !== "delete" && desk) {
        parts.push(
          h(
            "div",
            { class: "account__aside" },
            h("h3", { class: "account__aside-title", text: WORDS.noAccountTitle }),
            h("p", { text: WORDS.noAccountBody }),
            h("p", { class: "account__links" }, h("a", { href: HELP_KEPT, text: WORDS.noAccountKept }), " · ", h("a", { href: HELP_COPIES, text: WORDS.noAccountCopies })),
          ),
        );
      }
      ways.replaceChildren(...parts);
    };
    // With no client id for Apple or Google (today), nothing is asked and the screen is whole at once.
    const asks = anyClient(clients) && Boolean(returnAddress(win.location));
    if (!asks) draw([]);
    ui.show([title(WORDS.signInTitle), note ? h("p", { class: "account__note", text: note }) : null, h("p", { text: kind === "delete" ? WORDS.deleteSignIn : WORDS.signInLede }), ways]);
    if (!asks) return;
    const alive = ui.live();
    providers().then(
      (list) => alive() && draw(list),
      () => alive() && draw([]), // the service didn't say which are on: the passkey's buttons stand alone
    );
  }

  /* ── The account's basics: what needs no key ───────────────────────── */

  /** The request that is waiting, with its Cancel where this sign-in may cancel it. */
  function waitingPart(after) {
    const words = waitingWords(S.account?.waiting, locale);
    if (!words) return null;
    const mayCancel = S.account.waiting.mine || S.account.session?.open === true;
    return h(
      "div",
      { class: "account__waiting" },
      h("p", { text: words }),
      mayCancel
        ? button(ui, WORDS.cancelRequest, async () => {
            await cancelWaiting(call);
            // A syncing browser's status line and its notice on other pages say the request from what the
            // last pass heard, which can be fifteen minutes old: a pass now hears that it is gone.
            S.connector?.syncNow?.();
            await refresh();
            await after(WORDS.canceled);
          }, { kind: "tinted" }) // the box's one answer: never plain (BVJ, 2026-12-19)
        : null,
    );
  }

  /**
   * "Delete account…", and what it asks before it does anything, in its place. The links under it are
   * links, each on its line with the kit's arrow, never set beside a button as one of its own (BVJ,
   * 2026-12-19): what deleting does, and on /delete-account/ the account's page (showBasics).
   */
  function deletePart(after) {
    if (S.account?.waiting?.what === "delete") return null;
    const holder = h("div", { class: "account__delete" });
    const opener = h("button", { type: "button", class: "account__button account__button--danger kit-btn kit-btn--danger-tinted", text: WORDS.deleteOpen });
    const links = h("p", { class: "account__links" });
    opener.addEventListener("click", () => {
      const atOnce = deletesAtOnce(S.account);
      // A session that has opened the notebook and is new to it waits as one that hasn't, and is told why.
      const waits = newUntil(S.account) ? WORDS.deleteWaitsNew : WORDS.deleteWaits;
      askInPlace(ui, holder, {
        opener,
        before: links,
        ask: atOnce ? WORDS.deleteAtOnce : waits,
        yes: atOnce ? WORDS.deleteNow : WORDS.deleteAsk,
        kind: "danger",
        onYes: async () => {
          const answer = await deleteAccount(call);
          if (answer.deleted) {
            if (S.connector) await S.nb.leave(ctx);
            await forget();
            S.account = null;
            return showSignedOut(WORDS.deletedNow);
          }
          await refresh();
          await after();
        },
      });
    });
    if (kind !== "delete") links.append(h("a", { class: "kit-go", href: "/delete-account/", text: WORDS.deleteMore }));
    holder.append(opener, links);
    return holder;
  }

  /** Signing out a sign-in that holds no notebook: the session ends, and nothing else changes. */
  function signOutPart() {
    return button(ui, WORDS.signOut, async () => {
      try {
        await endSession(call);
      } catch (error) {
        if (!(error instanceof AccountRefusal) || !error.is("sign_in")) throw error;
      }
      await forget();
      S.account = null;
      showSignedOut();
      // The basics' main action, "Delete account…" its second (BVJ, 2026-12-19; E327); on /delete-account/, whose
      // box is about deleting, a second answer beside it.
    }, { kind: kind === "delete" ? "tinted" : "primary", "data-sign-out": "" });
  }

  /**
   * Where this sign-in, with Apple or Google, made the account it is signed in to, and the account
   * holds no notebook yet: a line saying so, and "I already have an account" (BVJ, 2026-12-19). The
   * service can't tell that two ways in are one person's, so a reader who has an account and signs in
   * with Google for the first time is in a new one. Deleting it is at once and loses nothing, since an
   * account with no notebook holds nothing (the service's DELETE /account), and the reader goes back to
   * sign in the way they did before, then adds Google from the account's page. On setup (notebook.js)
   * and on a phone's basics; never on /delete-account/'s box. A passkey's "Create account" is a choice
   * made on purpose, so it is offered nothing.
   */
  function madeNewPart() {
    const provider = S.session?.way?.kind;
    if (kind === "delete" || !S.session?.created || !PROVIDERS.includes(provider) || !S.account || S.account.notebook) return null;
    if (!deletesAtOnce(S.account)) return null;
    return h(
      "div",
      { class: "account__made" },
      h("p", { text: madeNewWords(provider) }),
      h(
        "div",
        { class: "account__actions" },
        // Tinted, so it reads as a way on beside setup's own button (BVJ, 2026-12-19: a plain one was too easy to miss).
        button(ui, WORDS.madeNewYes, async () => {
          const answer = await deleteAccount(call);
          if (!answer.deleted) {
            await refresh();
            return route();
          }
          await forget();
          S.account = null;
          S.joining = false;
          S.replace = false;
          S.adding = false;
          const said = madeNewGoneWords(provider);
          // A browser whose own link stopped keeps it: the account deleted was this sign-in's, not the link's.
          if (S.connector) return S.nb.showHome(ctx, said);
          return showSignedOut(said);
        }, { kind: "tinted" }),
      ),
    );
  }

  function basicsParts(after) {
    return { waiting: waitingPart(after), remove: deletePart(after) };
  }

  async function showBasics(note) {
    if (!S.account) return showSignedOut(note);
    const a = S.account;
    const again = (said) => showBasics(said);
    const { waiting, remove } = basicsParts(again);
    const way = S.session?.way?.kind;
    const nodes = [title(kind === "delete" ? WORDS.deleteTitle : WORDS.basicsTitle), note ? h("p", { class: "account__note", text: note }) : null];
    // The service's notices (./notices.js): each not yet put away, in full, before anything else; the rest
    // listed below. The box on /delete-account/ is about deleting, and shows neither.
    let read = null;
    if (kind !== "delete") {
      const kept = await keptShown(db, a.notices);
      nodes.push(noticesBox(ctx, { listed: a.notices, kept, after: () => refresh().then(again) }));
      read = noticesList(ctx, { listed: a.notices, kept });
    }
    nodes.push(madeNewPart());
    if (way) nodes.push(h("p", { text: signedInWords(way) }));
    if (kind !== "delete") {
      // Drawn only where notebook.js isn't (route): a phone or tablet, since a computer has Study.
      nodes.push(h("p", { text: a.notebook ? WORDS.phoneHasNotebook : WORDS.phoneNoNotebook }));
    }
    nodes.push(waiting, remove, read);
    let out = null;
    if (S.connector && !S.session) {
      // The box on /delete-account/ in a browser whose sync signs it in: the account's page is a link under
      // "Delete account…", with deleting's own links, or on a line of its own while a request waits.
      const home = h("a", { class: "kit-go", href: ACCOUNT_PATH, text: WORDS.homeTitle });
      const links = remove?.querySelector(".account__links");
      if (links) links.append(home);
      else nodes.push(h("p", { class: "account__links" }, home));
    } else {
      out = signOutPart();
      nodes.push(h("div", { class: "account__actions" }, out), h("p", { class: "account__hint", text: WORDS.signOutBasics }));
    }
    ui.show(nodes, out && signOutAsked() ? { focus: out } : undefined);
    return undefined;
  }

  /* ── Start ─────────────────────────────────────────────────────────── */

  if (!desk) {
    // The header's “Sign out” pressed on this page only changes the address (signOutAsked).
    win.addEventListener("hashchange", () => {
      const out = root.querySelector("[data-sign-out]");
      if (out?.isConnected && signOutAsked()) out.focus();
    });
  }

  try {
    if (desk) {
      S.nb = await import("./notebook.js");
      if (link) await S.nb.connect(ctx);
    }
    if (!S.connector) {
      const kept = await db.get("account");
      if (kept?.v === 1 && kept.service === service && typeof kept.token === "string") S.session = kept;
    }
    if (back) {
      await comeBack();
    } else {
      // A sign-in abandoned on Apple's or Google's page left its note; one past its five minutes goes.
      if (keptLapsed(await db.get("provider"))) await db.set({ provider: undefined });
      await refresh();
      await route();
    }
  } catch (error) {
    showProblem(error);
  }
  return ctx;
}


