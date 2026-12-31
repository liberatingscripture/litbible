// src/scripts/desk/account/notebook.js
//
// The half of the account page that touches the notebook's key (the plan's
// step 4h, and the spare key's step SK4): setting the notebook up, joining
// it, the account's home on a computer that syncs (the sync's status,
// "End-to-end encryption" with where the key lives inside it, the devices,
// the recovery code, the ways to sign in), and the step behind "Reconnect"
// for each stop only the reader can settle. ./page.js imports this file,
// dynamically, only on a computer with the Study Desk on: it brings the
// encryption and the sync with it, and a phone's browser never loads it.
//
// The rules are src/lib/desk-account.mjs's and are kept there: this file
// stores, links, and draws. Five things it must keep true itself:
//
//   - A SETUP CUT SHORT IS NEVER LOST. Before `POST /notebook` goes, the
//     device's keys, the keyring sealed to them, and the recovery code sealed
//     to them are written beside the page's sign-in ("account" in
//     ../sync/sync-db.js). If the answer never arrives, the next visit finds
//     them, proves the key, and carries on (`resumeSetup`). Without that, a
//     notebook could exist whose key and code no one holds.
//   - A RECOVERY CODE IS KEPT, SEALED TO THIS DEVICE'S OWN KEY, UNTIL THE
//     READER HAS TYPED TWO OF ITS GROUPS BACK ("code" in the same database).
//     A page closed on the code's screen shows it again. One kept before a
//     request whose answer never came is shown only after it has opened the
//     notebook's recovery holder as the service holds it (`resumeCode`).
//   - THE READER'S YES FOR `replace: true`. A browser that was syncing with
//     another notebook joins this one only from the button that says so
//     ("Join the new notebook"), never by itself.
//   - A PRF OUTPUT IS USED AND DROPPED. It opens or seals one holder and is
//     never stored, logged, or sent.
//   - A JOIN BY THE SPARE KEY ASKS FOR ONE DEVICE. By default the service
//     hands the notebook's key to a browser that signs in, and it answers a
//     sign-in for one device id. The device is kept beside the page's
//     sign-in (inside "account", as a setup is) before the service is asked,
//     so a page loaded again asks for the same one, and a join whose answer
//     never came is finished from the keyring the service holds for it
//     (`joinWithSpareKey`). The reader is asked nothing, and the key is taken
//     on the service's word only after the reference's checks.

import {
  AccountRefusal,
  AccountStop,
  acceptApproval,
  addHolder,
  askToJoin,
  findRequest,
  grant,
  groupsToAsk,
  handOvers,
  hasRecoveryCode,
  join,
  joinBySpareKey,
  mendSpareKey,
  newDevice,
  newRecoveryCode,
  news,
  openWithPasskey,
  openWithRecoveryCode,
  ownKeyring,
  prove,
  readHolders,
  readLists,
  removeDevices,
  renameDevice,
  seenIn,
  setUp,
  settingSeen,
  signOutDevice,
  switchToDeviceOnly,
  turnOffEndToEnd,
  turnOnEndToEnd,
  waysToOpen,
  whereKeyLives,
} from "../../../lib/desk-account.mjs";
import { addPasskeyWay, askToReplace, endSession, must, newUntil, readAccount, removeWay } from "../../../lib/desk-account-session.mjs";
import {
  CONNECT_PATH,
  WORDS,
  addQuestion,
  cleanName,
  codeGroupLabel,
  dayWords,
  deviceLine,
  deviceName,
  failureWords,
  handedLine,
  isSignInNews,
  newSessionWords,
  newsWords,
  removeAsk,
  renamedWords,
  HELD_KINDS,
  alreadyAsk,
  signOutAsk,
  signOutRemovesAsk,
  signOutUnsentAsk,
  wayWords,
} from "../../../lib/desk-account-words.mjs";
import { BACKUP_HREF } from "../../../lib/desk-first-use.mjs";
import {
  formatApprovalCode,
  formatRecoveryCode,
  fromBase64url,
  hpkeOpen,
  hpkeSeal,
  openKeyring,
  prfInput,
  randomBytes,
  readApprovalCode,
  readRecoveryCode,
  recoveryGroupMatches,
  sealKeyring,
} from "../../../lib/desk-crypto.mjs";
import { SUSPENDED_LINK, SUSPENDED_WORDS, noticeLinkLabel, noticeParagraphs, readNotice, referenceWords } from "../../../lib/desk-notice.mjs";
import { prfOnly } from "../../../lib/desk-passkey.mjs";
import { SLOT_EVENT } from "../../../lib/desk-sync-link.mjs";
import { needsReader, statusWords } from "../../../lib/desk-sync-status.mjs";
import { qrSvg } from "../../../lib/qr-svg.mjs";
import { deskCtx } from "../desk-ctx.js";
import { linkNotebook, startSync, unlink } from "../sync/start.js";
import { keptShown, noticesBox, noticesList } from "./notices.js";
import { askInPlace, button, confirmBox, field, focusConfirm, h, section } from "./ui.js";

/** The fixed PRF input, as a passkey prompt takes it. */
export const prfBytes = async () => (await prfInput()).bytes;

/** What a kept recovery code is sealed under: this device's own key, with this label. */
const CODE_INFO = "lit-notebook/1 account page: recovery code";

/**
 * How long the home holds back what lies under its three late sections
 * (showHome, "The home fills from the top down"). Claude's number: long
 * enough for the lists over an ordinary connection, short enough that
 * signing out never waits on a slow one.
 */
export const REST_WAIT_MS = 3000;
/** How often a device that asked to join looks for its grant, and one that showed a code looks for the request. */
export const POLL_MS = 3000;

const userAgent = (ctx) => ctx.env.userAgent ?? ctx.win.navigator.userAgent;
// The browser's brands go with its line: a test that hands in a line hands in its brands too, or none.
const brands = (ctx) => ("userAgent" in ctx.env ? ctx.env.brands : ctx.win.navigator.userAgentData?.brands);
/** What this browser is first called (`deviceName`). */
const ownName = (ctx) => deviceName(userAgent(ctx), brands(ctx));
const random = (ctx) => ctx.env.random ?? randomBytes;

async function openDeskStore(ctx) {
  if (ctx.S.store) return ctx.S.store;
  const { openStore } = await import("../store.js");
  ctx.S.store = await openStore({ ctx: deskCtx });
  return ctx.S.store;
}

/** A linked browser: opens the notebook and starts (or joins) this tab's connector. */
export async function connect(ctx) {
  const store = await openDeskStore(ctx);
  ctx.S.connector = await startSync({ store });
}

/** Whether a new sign-in belongs to the sync as it stands: the same browser, signed out and signed in again. */
export const takesSession = (ctx) => ctx.S.connector?.status().state === "signedOut" && !ctx.S.joining;

/** Stops syncing in this browser. The notebook stays, unless `forget` (signing out with all of it in the account: rule 14). */
export async function leave(ctx, { forget = false } = {}) {
  const { S } = ctx;
  await unlink({ store: await openDeskStore(ctx), forget });
  S.connector = null;
  S.link = null;
  S.joining = false;
  S.replace = false;
  S.adding = false;
  ctx.header?.(); // “Sign in” again
}

/** The sync's stops: signing out from one keeps the notebook here, as "Stop syncing in this browser" does. */
const STOPS = new Set(["signedOut", "removed", "otherNotebook", "noKeys", "cantOpen", "suspended"]);

/**
 * What signing out does with the notebook in this browser (BVJ, 2026-12-18;
 * rule 14): `{ clear: true }` where all of it is in the account (in sync,
 * nothing waiting, nothing refused), so it goes and signing in brings it
 * back; `{ unsent }` where some of it may not be (that many changes, or 0 for
 * a number not known: still starting, offline, a problem), so it stays unless
 * backed up; `{ stop: true }` in a stop, where it stays, as before.
 */
export function signOutLeaves(status) {
  const state = status?.state;
  if (!state || STOPS.has(state)) return { stop: true };
  const problems = status.problems ?? {};
  const unsent = (status.pending ?? 0) + (problems.stuck ?? 0) + (problems.blocked ?? 0);
  return state === "upToDate" && unsent === 0 ? { clear: true } : { unsent };
}

/* ── Keeping what a step must not lose ──────────────────────────────────── */

async function sealCode(device, code, groups, notebook) {
  const sealed = await hpkeSeal({ recipientPublic: device.key.public, info: CODE_INFO, plaintext: code });
  return { v: 1, notebook, enc: sealed.enc, ct: sealed.ct, groups };
}

async function openCode(device, kept) {
  try {
    return await hpkeOpen({ recipient: device.key, enc: kept.enc, info: CODE_INFO, ct: kept.ct });
  } catch {
    return null;
  }
}

/** Links this browser to the notebook and starts syncing. The page's own sign-in becomes the sync's. */
async function linkUp(ctx, { device, held, carry }) {
  const { S, db } = ctx;
  const token = S.session?.token ?? (await db.get("token"));
  const store = await openDeskStore(ctx);
  S.connector = await linkNotebook({ store, service: S.service, token, notebook: held.notebook, device, keyring: held, replace: S.replace === true, carry });
  S.link = S.connector.link;
  S.session = null;
  S.join = null;
  S.passkey = null;
  S.joining = false;
  S.replace = false;
  S.adding = false;
  ctx.header?.(); // the account button, now that this browser is linked
}

/* ── A passkey, asked for its PRF output alone ──────────────────────────── */

/** `{ id, output }` from one of `allow` (credential ids, bytes), or null when the passkey gave no output. */
async function passkeyOutput(ctx, allow) {
  const { S, door } = ctx;
  const rpId = S.session?.rpId ?? (await must(door, "POST", "/sign-in/passkey/options")).publicKey.rpId;
  const got = await prfOnly({ credentials: ctx.credentials(), rpId, allow, prfInput: await prfBytes(), random: random(ctx) });
  return got.output ? got : null;
}

const syncedPasskeys = (account) => (account?.ways ?? []).filter((way) => way.kind === "passkey" && way.syncs && way.credential);

/* ── The recovery code's screen ─────────────────────────────────────────── */

/**
 * Shows a recovery code, then asks two of its groups back. There is no way
 * past the check (BVJ, 2026-11-24). `after` runs once it passes, and the
 * kept copy is dropped then.
 */
function showCode(ctx, { code, groups, after }) {
  const { ui, db, win, doc } = ctx;
  const text = formatRecoveryCode(code);

  const shown = () => {
    // The two ways to keep the code are as likely as each other, so both are tinted (BVJ, 2026-12-19: how likely a button is to be used sets its level).
    const copy = button(
      ui,
      WORDS.codeCopy,
      async () => {
        await win.navigator.clipboard.writeText(text);
        ui.say(WORDS.codeCopied);
      },
      { kind: "tinted" },
    );
    const print = button(
      ui,
      WORDS.codePrint,
      () => {
        const root = doc.documentElement;
        root.setAttribute("data-account-print", "code");
        const done = () => root.removeAttribute("data-account-print");
        win.addEventListener("afterprint", done, { once: true });
        win.print();
      },
      { kind: "tinted" },
    );
    ui.show([
      ctx.title(WORDS.codeTitle),
      h("p", { text: WORDS.codeLede }),
      h("p", { class: "account__code", "data-account-code": true, translate: "no", text }),
      h("div", { class: "account__actions" }, copy, print),
      h("div", { class: "account__actions" }, button(ui, WORDS.codeSaved, check, { kind: "primary" })),
    ]);
  };

  const check = () => {
    const [first, second] = groups;
    const a = field(codeGroupLabel(first), { id: "account-code-a", maxlength: "8", inputmode: "text" });
    const b = field(codeGroupLabel(second), { id: "account-code-b", maxlength: "8", inputmode: "text" });
    const finish = button(
      ui,
      WORDS.codeFinish,
      async () => {
        if (!recoveryGroupMatches(code, first, a.input.value) || !recoveryGroupMatches(code, second, b.input.value)) return ui.warn(WORDS.codeWrong);
        await db.set({ code: undefined });
        await after();
      },
      { kind: "primary" },
    );
    ui.show(
      [
        ctx.title(WORDS.codeCheckTitle),
        h("p", { text: WORDS.codeCheckLede }),
        h("div", { class: "account__fields" }, a.row, b.row),
        h("div", { class: "account__actions" }, finish, button(ui, WORDS.codeShowAgain, shown, { kind: "tinted" })),
      ],
      { focus: a.input },
    );
  };

  shown();
}

/**
 * A code this browser kept and never saw confirmed. Shows it again when it
 * is real: it opens the notebook's recovery holder as the service holds it.
 * Returns true when the code's screen took the page.
 */
async function resumeCode(ctx, kept, after) {
  const { S, db } = ctx;
  const device = S.connector?.device();
  const drop = () => db.set({ code: undefined });
  if (!device || kept?.v !== 1 || kept.notebook !== S.connector.link.notebook) {
    await drop();
    return false;
  }
  const code = await openCode(device, kept);
  if (!code) {
    await drop();
    ctx.ui.say(WORDS.codeUnreadable);
    return false;
  }
  try {
    await openWithRecoveryCode({ call: S.connector.call, notebook: kept.notebook, code });
  } catch (error) {
    // The request that would have made it real never landed: it opens nothing, and showing it would mislead.
    if (error instanceof AccountStop) {
      await drop();
      return false;
    }
    // No answer, or signed out: it stays kept for the next visit, and the home shows without it.
    return false;
  }
  showCode(ctx, { code, groups: kept.groups, after });
  return true;
}

/* ── Setting up ─────────────────────────────────────────────────────────── */

async function dropSetup(ctx) {
  const { S, db } = ctx;
  if (!S.session?.setup) return;
  const { setup: _gone, ...rest } = S.session;
  S.session = rest;
  await db.set({ account: rest });
}

/**
 * A setup whose request went and whose answer this browser never saw. If the
 * account's notebook is the one it made, the device proves the key and the
 * setup carries on from the recovery code. Returns true when it did.
 */
async function resumeSetup(ctx) {
  const { S, call } = ctx;
  const setup = S.session?.setup;
  if (!setup) return false;
  if (!S.account?.notebook || S.account.notebook !== setup.notebook) {
    await dropSetup(ctx);
    return false;
  }
  const device = setup.device;
  const held = await openKeyring({ recipient: device.key, enc: setup.sealed.enc, ct: setup.sealed.ct });
  await prove({ call, device, held });
  const code = setup.code ? await openCode(device, setup.code) : null;
  await linkUp(ctx, { device, held, carry: setup.code ? { code: setup.code } : undefined });
  if (code) showCode(ctx, { code, groups: setup.code.groups, after: () => showHome(ctx, WORDS.codeDone) });
  else await showHome(ctx);
  return true;
}

/**
 * The two choices inside "End-to-end encryption": where the notebook's key
 * lives. `name` names the radio group and its ids; "Follows my account" is
 * off, with the reason under it, where no passkey here can carry the key.
 * Returns { form, where() }.
 */
function keyChoices(name, { canFollow }) {
  const choice = (value, title, body, { checked = false, off = false } = {}) => {
    const id = `${name}-${value}`;
    const input = h("input", { type: "radio", name, id, value, checked: checked || null, disabled: off || null });
    return h(
      "div",
      { class: "account__choice" },
      input,
      h("label", { for: id }, h("span", { class: "account__choice-title", text: title }), h("span", { class: "account__choice-body", text: body })),
      off ? h("p", { class: "account__hint", text: WORDS.followOff }) : null,
    );
  };
  const form = h(
    "fieldset",
    { class: "account__choices" },
    h("legend", { class: "sr-only", text: WORDS.setupLegend }),
    choice("account", WORDS.followTitle, WORDS.followBody, { checked: canFollow, off: !canFollow }),
    choice("device", WORDS.deviceTitle, WORDS.deviceBody, { checked: !canFollow }),
  );
  return { form, where: () => (form.querySelector("input:checked")?.value === "account" ? "account" : "device") };
}

/**
 * Setting up (step SK4; the final wording is step SK5's). BY DEFAULT THE
 * READER IS ASKED NOTHING: the service keeps a spare key, the screen says so
 * in a sentence, and one quiet line names the option, with the way to set up
 * with it. Where the deployment names no service key (`GET /account`'s
 * `serviceKey` is null) no spare key can be made, and the option's own
 * setup is the only one.
 */
export async function showSetup(ctx) {
  const { S, ui } = ctx;
  await dropSetup(ctx); // the account has no notebook, so a setup kept from before never landed
  if (!S.account?.serviceKey) return showSetupOn(ctx, { back: false });
  ui.show([
    ctx.title(WORDS.setupTitle),
    // A sign-in with Apple or Google that just made this account: "I already have an account" first (page.js).
    ctx.madeNewPart(),
    h("p", { text: WORDS.setupSpare }),
    h("div", { class: "account__actions" }, button(ui, WORDS.setupGo, () => runSetup(ctx, "spare"), { kind: "primary" }), signOutLink(ctx, "tinted")),
    // The other way's line and its button are one group, apart from the row above (E327).
    h(
      "div",
      { class: "account__option" },
      h("p", { class: "account__hint", text: WORDS.setupOption }),
      h("div", { class: "account__actions" }, button(ui, WORDS.setupOptionGo, () => showSetupOn(ctx, { back: true }), { kind: "plain" })),
    ),
  ]);
  return undefined;
}

/** Setting up with "End-to-end encryption" on: where the notebook's key lives, and then the recovery code. */
function showSetupOn(ctx, { back }) {
  const { S, ui } = ctx;
  const canFollow = syncedPasskeys(S.account).length > 0 && S.passkey?.prfEnabled !== false;
  const choices = keyChoices("account-key", { canFollow });
  const go = button(ui, WORDS.setupContinue, () => runSetup(ctx, choices.where()), { kind: "primary" });
  ui.show([
    ctx.title(WORDS.setupTitle),
    ctx.madeNewPart(),
    back ? h("p", { text: WORDS.setupOn }) : null,
    h("p", { text: WORDS.setupLede }),
    choices.form,
    h("p", { class: "account__hint", text: WORDS.setupNext }),
    h("div", { class: "account__actions" }, go, back ? button(ui, WORDS.setupOptionBack, () => showSetup(ctx), { kind: "tinted" }) : null, signOutLink(ctx)),
  ]);
}

/** `choice` is "spare" (the default), or where the key lives with the option on: "account" or "device". */
async function runSetup(ctx, choice) {
  const { S, ui, call, db } = ctx;
  const spare = choice === "spare" ? S.account?.serviceKey : null;
  let passkey = null;
  if (choice === "account") {
    let got = S.passkey?.prf ? { id: S.passkey.id, output: S.passkey.prf } : null;
    got ??= await passkeyOutput(ctx, S.passkey?.id ? [S.passkey.id] : syncedPasskeys(S.account).map((way) => fromBase64url(way.credential)));
    if (!got) return ui.warn(WORDS.followFailed);
    passkey = { credential: got.id, prf: got.output };
  }
  const device = await newDevice({ name: ownName(ctx) });
  const groups = groupsToAsk(random(ctx));
  let kept = null;
  let made;
  try {
    made = await setUp({
      call,
      device,
      spare,
      passkey,
      recovery: true,
      random: random(ctx),
      keep: async ({ code, notebook, held }) => {
        const sealed = await sealKeyring({ keyring: held, recipientPublic: device.key.public });
        // By default there is no code: the spare key is the way back.
        kept = code ? await sealCode(device, code, groups, notebook) : null;
        S.session = { ...S.session, setup: { notebook, device, sealed: { enc: sealed.enc, ct: sealed.ct }, code: kept } };
        await db.set({ account: S.session });
      },
    });
  } catch (error) {
    // A refusal, or a holder that couldn't be made, means nothing was made. No answer means it may have
    // been: what was kept stays for the next try.
    if (!(error instanceof AccountRefusal) && !(error instanceof AccountStop)) throw error;
    await dropSetup(ctx);
    if (!(error instanceof AccountRefusal) || !error.is("already_set_up")) throw error;
    await ctx.refresh();
    await showJoin(ctx);
    ui.say(failureWords(error));
    return undefined;
  }
  await linkUp(ctx, { device, held: made.held, carry: kept ? { code: kept } : undefined });
  if (made.code) showCode(ctx, { code: made.code, groups, after: () => showHome(ctx, WORDS.codeDone) });
  else await showHome(ctx, WORDS.setupDone);
  return undefined;
}

/** Ends a sign-in that has joined nothing. */
async function endSignIn(ctx) {
  const { S } = ctx;
  if (S.session) {
    try {
      await endSession(ctx.call);
    } catch (error) {
      if (!(error instanceof AccountRefusal) || !error.is("sign_in")) throw error;
    }
    await ctx.forget();
  }
  S.joining = false;
  S.replace = false;
  S.adding = false;
  S.account = null;
}

/**
 * Ends a sign-in that has joined nothing, from the setup and join screens. `kind` is the caller's, by how likely
 * leaving is there: tinted beside setup's one way on, plain under the join screen's ways to open the notebook, where
 * it is the least likely answer (BVJ, 2026-12-19: likelihood sets a button's level, never its place in a row).
 */
function signOutLink(ctx, kind = "quiet") {
  const { S, ui } = ctx;
  return button(
    ui,
    WORDS.signOut,
    async () => {
      await endSignIn(ctx);
      if (S.connector) return showHome(ctx);
      ctx.showSignedOut();
    },
    { kind },
  );
}

/* ── A browser that already holds a notebook of its own ────────────────── */

/**
 * What this browser's notebook holds that would be added to the account's,
 * counted by kind (trash left out), or null where it holds none of
 * `HELD_KINDS` (a label alone asks nothing) or can't be read.
 */
async function heldHere(ctx) {
  let records;
  try {
    records = await (await openDeskStore(ctx)).all();
  } catch {
    return null;
  }
  const counts = {};
  for (const record of records) if (record?.kind && record.kind !== "trash") counts[record.kind] = (counts[record.kind] ?? 0) + 1;
  return HELD_KINDS.some((kind) => counts[kind] > 0) ? counts : null;
}

/**
 * After a sign-in that isn't this browser's sync: setup, or a join. Where
 * the browser already holds a notebook of its own, the reader is asked
 * first whether it is theirs (BVJ, 2026-12-18; rule 31), since linking adds
 * all of it to the account's notebook and syncs it to every device. A
 * browser that is linked (joining again after a stop) holds the account's
 * own notebook, and is asked nothing.
 */
export async function showNext(ctx) {
  const { S, ui } = ctx;
  const next = () => (S.account.notebook ? showJoin(ctx) : showSetup(ctx));
  if (S.connector || S.adding) return next();
  const alive = ui.live();
  const counts = await heldHere(ctx);
  if (!alive()) return undefined;
  if (!counts) return next();
  ui.show([
    ctx.title(WORDS.alreadyTitle),
    h("p", { text: alreadyAsk(counts) }),
    h(
      "div",
      { class: "account__actions" },
      button(ui, WORDS.alreadyYes, () => {
        S.adding = true;
        return next();
      }, { kind: "primary" }),
      button(ui, WORDS.alreadyNo, async () => {
        // Nothing is linked and nothing is added: the sign-in ends, and the notebook here stays as it was.
        await endSignIn(ctx);
        ctx.showSignedOut(WORDS.alreadyLeft);
      }, { kind: "tinted" }),
    ),
    h("p", { class: "account__hint", text: WORDS.alreadyNote }),
  ]);
  return undefined;
}

/* ── Joining ────────────────────────────────────────────────────────────── */

/** Runs `step` every POLL_MS until it answers true, the screen changes, or `stop()` is called. A step that can't reach the service is tried again. */
function poll(ctx, step, onStop) {
  const setTimer = ctx.env.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = ctx.env.clearTimer ?? ((t) => clearTimeout(t));
  const alive = ctx.ui.live();
  let timer = null;
  let over = false;
  const tick = async () => {
    timer = null;
    if (over || !alive()) return;
    try {
      if (await step()) {
        over = true;
        return;
      }
    } catch (error) {
      if (error instanceof AccountStop || error instanceof AccountRefusal) {
        over = true;
        if (alive()) onStop(error);
        return;
      }
    }
    if (!over && alive()) timer = setTimer(tick, POLL_MS);
  };
  timer = setTimer(tick, POLL_MS);
  return () => {
    over = true;
    if (timer) clearTimer(timer);
  };
}

/**
 * An approval code as the page shows it: its characters, and a QR code of the link that carries it after a `#`.
 * The link is on the page's own address (`origin`), so a code shown on the beta address opens the beta's page.
 */
function codeFigure(code, origin) {
  const text = formatApprovalCode(code);
  const link = `${origin}${CONNECT_PATH}#a=${text.replaceAll("-", "")}`;
  const qr = h("div", { class: "account__qr" });
  qr.innerHTML = qrSvg(link, { title: "A QR code that carries this code" });
  return h("div", { class: "account__figure" }, h("p", { class: "account__code account__code--short", translate: "no", text }), qr);
}

/** The device a join by the spare key asks for, kept before the service is asked (the header's fifth rule). */
async function keepJoin(ctx, J) {
  const { S, db } = ctx;
  const join = { notebook: J.notebook, device: J.device };
  S.join = join; // for this visit, whoever's sign-in it is
  // Joining again with the sync's own sign-in there is no page sign-in to keep it beside.
  if (!S.session || S.session.join?.device?.id === J.device.id) return;
  S.session = { ...S.session, join };
  await db.set({ account: S.session });
}

async function dropJoin(ctx) {
  const { S, db } = ctx;
  S.join = null;
  if (!S.session?.join) return;
  const { join: _gone, ...rest } = S.session;
  S.session = rest;
  await db.set({ account: rest });
}

/** Ends the page's own sign-in, where it has one: a sign-in that can no longer be handed the key is not left alive. */
async function endPageSignIn(ctx) {
  if (!ctx.S.session) return;
  try {
    await endSession(ctx.call);
  } catch {
    /* offline, or ended already: it runs out on its own */
  }
  await ctx.forget();
}

/**
 * The default (the spec's "By the spare key"): this browser asks the service
 * for the keyring, checks it, and joins, and its reader is asked nothing.
 * Returns { done: true } when the page has moved on (joined, signing in
 * again, or a failure said with its "Try again"), else { done: false, note }
 * and the other ways are offered.
 */
async function joinWithSpareKey(ctx, J) {
  const { S, ui, call, db } = ctx;
  ui.show([ctx.title(WORDS.joinTitle), h("p", { class: "account__loading", text: WORDS.joinOpening })]);
  const again = [S.join, S.session?.join].find((kept) => kept?.notebook === J.notebook && kept.device?.id) ?? null;
  if (again) J.device = again.device;
  await keepJoin(ctx, J);
  const linked = async (held) => {
    await linkUp(ctx, { device: J.device, held });
    await showHome(ctx, WORDS.joined);
    return { done: true };
  };
  const signInAgain = () => {
    ctx.showSignedOut(WORDS.signInAgain);
    return { done: true };
  };
  // Joining again, this browser already holds a keyring for the notebook: whichever keyring it is given
  // (handed over, or its own entry's) is checked against that one, and is never a reason to drop it.
  let held = null;
  let highest;
  // What a refusal leads to. Null, or anything thrown from here, is said with “Try again.”
  const refused = async (error) => {
    if (!(error instanceof AccountRefusal)) return null;
    const open = error.is("not_allowed", "already_open");
    const listed = error.is("exists", "device");
    // A join that was accepted and whose answer never came: the device has its entry, and the service
    // holds its keyring. It is opened and checked as one handed over is, and the session proves the key.
    if (again && (open || listed)) {
      const kept = await ownKeyring({ call, device: J.device, notebook: J.notebook, held, highest });
      const proved = kept
        ? await prove({ call, device: J.device, held: kept }).then(
            () => true,
            (failed) => {
              if (failed instanceof AccountRefusal && failed.is("not_allowed", "own_entry")) return false;
              throw failed;
            },
          )
        : false;
      if (proved) return linked(kept);
      // The entry was joined under another sign-in (the reader signed out and in again between), and the
      // service attaches a sign-in that is new to its own entry alone. This one joins as a new device,
      // once, and the entry it can't take stays on the list for the reader to remove.
      if (listed && !J.fresh) {
        await dropJoin(ctx);
        J.device = await newDevice({ name: ownName(ctx) });
        J.fresh = true;
        return joinWithSpareKey(ctx, J);
      }
    }
    // An open session has no spare key to ask for. A device whose session is open and that can't open
    // its key signs its own entry out, signs its reader in again, and joins as a new device.
    if (open) {
      const id = S.session ? S.account?.session?.device : S.connector?.device()?.id;
      try {
        await signOutDevice({ call, device: id ? { id } : null });
      } catch (failed) {
        if (!(failed instanceof AccountRefusal)) throw failed;
      }
      await dropJoin(ctx);
      if (S.session) await ctx.forget();
      return signInAgain();
    }
    // The sign-in is more than ten minutes old, or it was answered for another device: sign in again.
    if (error.is("not_allowed", "fresh_sign_in") || error.is("not_allowed", "one_device")) {
      if (error.is("not_allowed", "one_device")) await dropJoin(ctx);
      await endPageSignIn(ctx);
      return signInAgain();
    }
    // No spare key after all (the option was turned on a moment ago), or a dead one: the other ways.
    if (error.is("gone", "holder")) {
      await dropJoin(ctx);
      J.holders = await readHolders(call);
      J.ways = { ...waysToOpen(J.holders), spare: false };
      return { done: false };
    }
    return null;
  };
  try {
    const mine = S.connector?.link?.notebook === J.notebook ? S.connector : null;
    held = mine ? await mine.keyring() : null;
    highest = held ? (await db.get("meta"))?.highest : undefined;
    const joined = await joinBySpareKey({ call, device: J.device, notebook: J.notebook, was: await db.get("was"), held, highest });
    return await linked(joined.held);
  } catch (first) {
    let error = first;
    try {
      const ended = await refused(first);
      if (ended) return ended;
    } catch (later) {
      error = later;
    }
    // What was handed over didn't pass this browser's checks: nothing was kept, and the other ways are offered.
    if (error instanceof AccountStop && error.why === "handOverBroken") return { done: false, note: failureWords(error) };
    // No answer, most often. The device asked for is kept, so the next try asks for the same one.
    ui.show([ctx.title(WORDS.joinTitle), h("div", { class: "account__actions" }, button(ui, WORDS.tryAgain, () => showJoin(ctx), { kind: "primary" }), signOutLink(ctx, "tinted"))]);
    ui.fail(error);
    return { done: true };
  }
}

/**
 * The account has a notebook and this browser isn't in it. By default the
 * service keeps a spare key, and the browser asks for it. With "End-to-end
 * encryption" on: by the passkey that holds the key, by approval from a
 * device that has it, or with the recovery code.
 */
export async function showJoin(ctx, note) {
  const { S, call } = ctx;
  if (await resumeSetup(ctx)) return;
  const holders = await readHolders(call);
  const J = { device: await newDevice({ name: ownName(ctx) }), holders, ways: waysToOpen(holders), notebook: S.account.notebook, stop: null };
  if (J.ways.spare) {
    const ended = await joinWithSpareKey(ctx, J);
    if (ended.done) return;
    note = ended.note ?? note;
  }
  // The passkey that just signed the reader in may open the notebook with no second prompt.
  if (S.passkey?.prf) {
    const { id, prf } = S.passkey;
    S.passkey = { ...S.passkey, prf: null };
    const opened = await openWithPasskey({ call, notebook: J.notebook, credential: id, prf, holders });
    if (opened) return finishJoin(ctx, J, opened);
  }
  drawJoin(ctx, J, note);
  if (S.pendingCode) {
    const typed = S.pendingCode;
    S.pendingCode = null;
    await ctx.ui.run(null, () => startApproval(ctx, J, readApprovalCode(typed)));
  }
}

async function finishJoin(ctx, J, opened) {
  J.stop?.();
  await join({ call: ctx.call, device: J.device, held: opened.held, holder: opened.holder });
  await linkUp(ctx, { device: J.device, held: opened.held });
  await showHome(ctx, WORDS.joined);
}

function drawJoin(ctx, J, note) {
  const { ui } = ctx;
  J.stop?.();
  J.area = h("div", { class: "account__step" });
  const steps = [];
  // The spare key is there and what it handed over didn't pass: asking again is the first way.
  if (J.ways.spare) steps.push([WORDS.tryAgain, () => showJoin(ctx)]);
  if (J.ways.passkeys.length) {
    steps.push([
      WORDS.joinPasskey,
      async () => {
        const got = await passkeyOutput(ctx, J.ways.passkeys);
        const opened = got ? await openWithPasskey({ call: ctx.call, notebook: J.notebook, credential: got.id, prf: got.output, holders: J.holders }) : null;
        if (!opened) return ui.warn(WORDS.joinPasskeyNo);
        await finishJoin(ctx, J, opened);
      },
    ]);
  }
  steps.push([WORDS.joinApprove, () => startApproval(ctx, J)]);
  if (J.ways.recovery) steps.push([WORDS.joinRecovery, () => drawRecovery(ctx, J)]);
  // The ways come most likely first (a passkey that can open it, approval from another device, the recovery code, a
  // last resort): the most likely filled, the next tinted, a third level plain. The order shows the levels; how likely
  // each is sets them (BVJ, 2026-12-19).
  const ways = steps.map(([label, step], i) => button(ui, label, step, { kind: ["primary", "tinted"][i] ?? "quiet" }));
  // A request that waits (to start a new notebook, or to delete the account) is said here too,
  // with its Cancel for the sign-in that asked.
  const { waiting } = ctx.basicsParts((said) => showJoin(ctx, said));
  ui.show([
    ctx.title(WORDS.joinTitle),
    note ? h("p", { class: "account__note", text: note }) : null,
    waiting,
    h("p", { text: WORDS.joinLede }),
    h("div", { class: "account__actions account__actions--stack" }, ways),
    J.area,
    cantPart(ctx, J),
    h("div", { class: "account__actions" }, signOutLink(ctx)),
  ]);
}

/**
 * "I can’t do any of these": asking to start a new notebook in the old one's
 * place (the spec's `POST /notebook/replace`). The request waits seven days and
 * a device that still has the key can cancel it, so the button asks nothing
 * more; while any request waits, the line above says so and this is not
 * offered.
 */
function cantPart(ctx, J) {
  const { S, ui, call } = ctx;
  if (S.account?.waiting) return null;
  // Its words ("no one can open it, and we can't either") hold only where the service keeps no spare key.
  if (J.ways.spare) return null;
  return h(
    "details",
    { class: "account__more-ways" },
    h("summary", { text: WORDS.joinCant }),
    h("h3", { class: "account__subhead", text: WORDS.replaceTitle }),
    h("p", { text: WORDS.replaceLede }),
    button(ui, WORDS.replaceAsk, async () => {
      J.stop?.();
      await askToReplace(call);
      await ctx.refresh();
      await showJoin(ctx, WORDS.replaceAsked);
    }, { kind: "tinted" }), // its part's one answer: never plain (BVJ, 2026-12-19)
  );
}

/** By approval: this device asks, shows the code (or uses one typed from the other device), and waits for its grant. */
async function startApproval(ctx, J, typed = null) {
  const { ui, call } = ctx;
  J.stop?.();
  const code = typed ?? random(ctx)(10);
  const asked = await askToJoin({ call, device: J.device, code });
  const parts = [h("h3", { class: "account__subhead", text: WORDS.joinApprove })];
  if (!typed) {
    const entry = field(WORDS.joinTypeLabel, { id: "account-join-code", maxlength: "24" });
    parts.push(
      h("p", { text: WORDS.joinApproveLede }),
      codeFigure(code, ctx.win.location.origin),
      h("p", { class: "account__wait", text: WORDS.joinWaiting }),
      h(
        "details",
        { class: "account__more-ways" },
        h("summary", { text: WORDS.joinTypeInstead }),
        entry.row,
        button(ui, WORDS.setupContinue, () => startApproval(ctx, J, readApprovalCode(entry.input.value)), { kind: "tinted" }),
      ),
    );
  } else {
    parts.push(h("p", { class: "account__wait", text: WORDS.joinWaiting }));
  }
  J.area.replaceChildren(...parts);
  J.stop = poll(
    ctx,
    async () => {
      const got = await acceptApproval({ call, device: J.device, asked });
      if (!got) return false;
      await linkUp(ctx, { device: J.device, held: got.held });
      await showHome(ctx, WORDS.joined);
      return true;
    },
    (error) => {
      J.area.replaceChildren(h("p", { class: "account__note", text: failureWords(error) }), button(ui, WORDS.startAgain, () => startApproval(ctx, J), { kind: "tinted" }));
    },
  );
}

function drawRecovery(ctx, J) {
  const { ui, call } = ctx;
  J.stop?.();
  const entry = field(WORDS.joinRecoveryLabel, { id: "account-join-recovery", maxlength: "40" });
  const open = button(
    ui,
    WORDS.joinOpen,
    async () => {
      let code;
      try {
        code = readRecoveryCode(entry.input.value);
      } catch (error) {
        throw new AccountStop("wrongCode", error);
      }
      const opened = await openWithRecoveryCode({ call, notebook: J.notebook, code, holders: J.holders });
      await finishJoin(ctx, J, opened);
    },
    { kind: "primary" },
  );
  J.area.replaceChildren(h("h3", { class: "account__subhead", text: WORDS.joinRecovery }), entry.row, h("div", { class: "account__actions" }, open));
  entry.input.focus();
}

/* ── The account's home ─────────────────────────────────────────────────── */

const format = (locale) => ({
  time: (iso) => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(new Date(iso)),
  day: (iso) => dayWords(iso, locale),
});

/** The step behind "Reconnect" for a stop only the reader can settle. */
function stopPart(ctx, status) {
  const { S, ui } = ctx;
  const words = statusWords(status, format(ctx.locale));
  const rejoin = async (replace) => {
    // The reader's own yes to leaving the notebook this browser was syncing with.
    S.replace = replace;
    S.joining = true;
    let account = null;
    try {
      account = await readAccount(S.connector.call);
    } catch (error) {
      if (!(error instanceof AccountRefusal) || !error.is("sign_in")) throw error;
    }
    if (!account) return signInHere(); // signs in, and comes back to join
    S.account = account;
    return account.notebook ? showJoin(ctx) : showSetup(ctx);
  };
  // With a passkey alone the prompt opens here. Once Apple or Google is offered, the reader may have no
  // passkey at all, so the sign-in screen and its buttons are shown.
  const signInHere = async () => ((await ctx.providers().catch(() => [])).length ? ctx.showSignedOut() : ctx.signIn());
  const actions = [];
  const leaveHere = button(ui, WORDS.stopLeave, async () => {
    // The session ends first, so it isn't left alive on the service, held by no one (SY9b-2; BVJ,
    // 2026-11-26). It is worth one try and no more: offline, or already signed out, syncing stops here all the same.
    try {
      await endSession(S.connector.call);
    } catch {
      /* best effort */
    }
    await leave(ctx);
    await ctx.forget();
    ctx.showSignedOut(WORDS.stopLeaveNote);
  }, { kind: "tinted" }); // the stop's second answer, or a suspension's one (BVJ, 2026-12-19: plain is tertiary)
  // A suspended account (the service's notice): nothing to reconnect. The notice's own words, as they came,
  // its reference, its link ("Write to us"), and the way to stop syncing here; deleting the account is below.
  if (status.state === "suspended") {
    const notice = readNotice(status.notice);
    const paragraphs = notice ? noticeParagraphs(notice.text) : [SUSPENDED_WORDS];
    if (words.detail.some((line) => /will sync once the suspension is lifted/.test(line))) paragraphs.push(words.detail.find((line) => /will sync once/.test(line)));
    return h(
      "div",
      { class: "account__stop account__stop--suspended", role: "group" },
      ...paragraphs.map((text) => h("p", { text })),
      notice?.ref ? h("p", { class: "account__notice-meta", text: referenceWords(notice.ref) }) : null,
      // "Write to us" is a link, on its line with the kit's arrow, not set beside the button as one (BVJ, 2026-12-19).
      h("p", { class: "account__links" }, h("a", { class: "kit-go", href: notice?.link ?? SUSPENDED_LINK, text: noticeLinkLabel("suspended") })),
      h("div", { class: "account__actions" }, leaveHere),
    );
  }
  if (status.state === "signedOut") actions.push(button(ui, WORDS.stopSignIn, signInHere, { kind: "primary" }));
  else if (status.state === "otherNotebook") actions.push(button(ui, WORDS.stopJoinNew, () => rejoin(true), { kind: "primary" }));
  else actions.push(button(ui, WORDS.stopJoin, () => rejoin(false), { kind: "primary" }));
  actions.push(leaveHere);
  return h("div", { class: "account__stop", role: "group" }, h("p", { text: [words.line, ...words.detail].join(" ") }), h("div", { class: "account__actions" }, actions));
}

export async function showHome(ctx, note) {
  const { S, ui, db, doc } = ctx;
  const connector = S.connector;
  if (!connector) return ctx.route(note);

  // A recovery code that was made and never confirmed comes first.
  const kept = await db.get("code");
  if (kept && (await resumeCode(ctx, kept, () => showHome(ctx, WORDS.codeDone)))) return;

  const H = { lists: null, held: null, device: null, loading: false };
  const stop = h("div", { class: "account__stop-slot" });
  // The service's notices not yet put away (./notices.js), above everything but a stop: the one way LIT
  // Bible can reach a reader, each in full with its link and "OK."
  const notices = h("div", { class: "account__notices-slot" });
  const said = h("div", { class: "account__news" });
  const waiting = h("div");
  const e2e = section(WORDS.e2eTitle);
  const devices = section(WORDS.devicesTitle);
  const recovery = section(WORDS.recoveryTitle);
  const ways = section(WORDS.waysTitle);
  const needOpen = [e2e, devices, recovery];
  // By default there is no recovery code and nothing to say of one: the section is for a notebook that
  // has one, or has "End-to-end encryption" on, where one is required.
  const shows = (part) => part !== recovery || (H.lists !== null && (H.lists.endToEnd || hasRecoveryCode(H.lists)));
  const slot = h("div", { "data-desk-sync-slot": true, hidden: true });
  // The notices the reader has put away, listed while the service lists them (./notices.js).
  const read = h("div", { class: "account__notices-read" });
  // Signing out and deleting are two sections (BVJ, 2026-12-19: “Let's separate Sign out from delete”).
  // Deleting's is hidden while it has nothing to offer: a request to delete waits (deletePart, page.js),
  // and is said above with the other waiting request.
  const end = section(WORDS.signOutTitle);
  const deleting = section(WORDS.deleteTitle);
  deleting.hidden = true;
  // THE HOME FILLS FROM THE TOP DOWN (BVJ, 2026-11-25). The three sections above wait on the notebook's
  // lists, which are requests of their own, so over a network they arrive after the rest. What lies under
  // them is held back until they are drawn, or known not to be coming (`settle`), so nothing a reader can
  // already see, or is about to press, moves down the page.
  const rest = h("div", { class: "account__rest", hidden: true }, ways, read, end, deleting);

  ui.show([ctx.title(WORDS.homeTitle), note ? h("p", { class: "account__note", text: note }) : null, stop, notices, said, section(WORDS.syncTitle, slot), waiting, e2e, devices, recovery, rest]);
  doc.dispatchEvent(new CustomEvent(SLOT_EVENT));
  const alive = ui.live();
  const again = (text) => showHome(ctx, text);

  /* What is under the lists shows once they are settled, and no later than REST_WAIT_MS. */

  const setTimer = ctx.env.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = ctx.env.clearTimer ?? ((t) => clearTimeout(t));
  let settled = false;
  let wantSignOut = false;
  let restTimer = null;
  const openSignOut = () => {
    const opener = end.querySelector("[data-account-signout]");
    if (!opener) return;
    // Asked already: the question stands where the button was, and is brought into view.
    if (opener.hidden) {
      opener.parentElement.querySelector(".account__confirm")?.scrollIntoView?.({ block: "center" });
      return focusConfirm(opener.parentElement);
    }
    opener.scrollIntoView?.({ block: "center" });
    opener.click();
  };
  const settle = () => {
    if (settled) return;
    settled = true;
    if (restTimer) clearTimer(restTimer);
    if (!alive()) return;
    rest.hidden = false;
    if (wantSignOut) openSignOut();
    wantSignOut = false;
  };
  // Signing out and deleting are down there, so the wait has an end whatever the service does.
  restTimer = setTimer(settle, REST_WAIT_MS);

  /* Each part, drawn from what is known now. */

  /** The service's notices, from the account as it was last read: the ones to put away above, the rest listed below. */
  const drawNotices = async () => {
    const listed = S.account?.notices ?? [];
    const kept = await keptShown(db, listed);
    if (!alive()) return;
    const box = noticesBox(ctx, { listed, kept, after: () => again() });
    notices.replaceChildren(...(box ? [box] : []));
    const list = noticesList(ctx, { listed, kept });
    read.replaceChildren(...(list ? [list] : []));
  };

  /** Draws the sign-out question again where what signing out would do has changed since it was drawn (the sync caught up, say). */
  let reask = null;

  const drawAccount = () => {
    const parts = ctx.basicsParts(again);
    waiting.replaceChildren(...(parts.waiting ? [parts.waiting] : []));
    drawNotices().catch((error) => ui.fail(error));
    const out = h("div", { class: "account__signout" });
    // The home's one filled button: signing out is its likeliest step, "Delete account…" its second (BVJ, 2026-12-19; E327).
    const opener = h("button", { type: "button", class: "account__button account__button--primary kit-btn kit-btn--filled", text: WORDS.signOut, "data-account-signout": true });
    /**
     * Signs out: off the account's devices, the sync stopped, and the notebook taken off this browser
     * where `clear` (rule 14). `said` is what the signed-out screen says.
     */
    const signOutNow = async ({ clear, said }) => {
      // Asked again at the press: a change made since the question was drawn keeps the notebook here.
      if (clear && !signOutLeaves(connector.status()).clear) return ask();
      const device = connector.device();
      // Removed, or on a notebook that was replaced: this browser's entry is gone, so its session
      // belongs to no device, and only ending the session works (COH9-1). Suspended: removing the
      // entry is refused, and ending the session is answered (the spec's "A suspended account").
      const state = connector.status()?.state;
      const attached = state !== "removed" && state !== "otherNotebook" && state !== "suspended";
      try {
        await signOutDevice({ call: connector.call, device, attached });
      } catch (error) {
        // An entry or a sign-in the service no longer has is as good as signed out; anything else is tried again.
        if (!(error instanceof AccountRefusal) || !(error.is("sign_in") || error.is("gone") || error.is("not_found"))) throw error;
      }
      // The sync is stopped and unlinked first, in every tab, so nothing comes in to what goes.
      await leave(ctx, { forget: clear });
      S.account = null;
      ctx.showSignedOut(said);
    };
    // By default, signing in again is all that coming back takes; with the option on, where the key lives decides.
    const whereNow = () => (H.lists ? (H.lists.endToEnd ? whereKeyLives(H.lists) : "spare") : null);
    const kindOf = (leaves) => `${leaves.clear ? "clear" : leaves.stop ? "stop" : `unsent ${leaves.unsent}`} ${whereNow()}`;
    let shown = null;
    reask = () => {
      // Never while a choice is running: signing out stops the sync, which says so.
      if (!out.isConnected || !out.querySelector(".account__confirm") || out.querySelector('.account__confirm [aria-disabled="true"]')) return;
      if (kindOf(signOutLeaves(connector.status())) !== shown) ask();
    };
    /** Cancel: the question goes, and "Sign out" comes back where it was. */
    const back = () => {
      opener.hidden = false;
      opener.focus();
    };
    /**
     * The question, drawn from what the sync says now, in the place of "Sign out" (BVJ, 2026-12-19: “The
     * notice should replace the sign out button”): replaced in place when asked again.
     */
    const ask = () => {
      out.querySelector(".account__confirm")?.remove();
      const where = whereNow();
      const leaves = signOutLeaves(connector.status());
      shown = kindOf(leaves);
      const keep = (kind) => button(ui, WORDS.signOutKeep, () => signOutNow({ clear: false, said: WORDS.signedOutKept }), { kind });
      const box = leaves.clear
        ? confirmBox(ui, {
            ask: signOutRemovesAsk(where),
            yes: WORDS.signOutConfirm,
            kind: "danger",
            onYes: () => signOutNow({ clear: true, said: WORDS.signedOutRemoved }),
            // With the key on this browser alone, coming back takes the recovery code or another device: keeping it here is
            // offered. So it is while the lists that say where the key lives haven't come (drawn again when they do).
            also: where === "device" || where === null ? [keep("tinted")] : [],
            // With two ways to sign out offered, backing out is the less likely answer: plain. Alone beside the yes, tinted.
            cancel: where === "device" || where === null ? "plain" : "tinted",
            onCancel: back,
          })
        : leaves.stop
          ? confirmBox(ui, {
              ask: signOutAsk(where),
              yes: WORDS.signOutConfirm,
              onYes: () => signOutNow({ clear: false, said: WORDS.signedOutNow }),
              onCancel: back,
            })
          : confirmBox(ui, {
              // Something here may not be in the account: no choice loses it.
              ask: signOutUnsentAsk(leaves.unsent),
              yes: WORDS.signOutKeep,
              onYes: () => signOutNow({ clear: false, said: WORDS.signedOutKept }),
              also: [h("a", { class: "account__button account__button--plain kit-btn kit-btn--tinted", href: BACKUP_HREF, text: WORDS.signOutBackUp })],
              // Waiting for the changes to reach the account is as likely as backing them up, so Cancel is tinted too.
              cancel: "tinted",
              onCancel: back,
            });
      opener.hidden = true;
      out.append(box);
      focusConfirm(out);
    };
    opener.addEventListener("click", () => {
      if (out.querySelector(".account__confirm")) return;
      ask();
    });
    out.append(opener);
    end.replaceChildren(end.firstChild, out);
    const offered = S.account && parts.remove;
    deleting.replaceChildren(deleting.firstChild, ...(offered ? [parts.remove] : []));
    deleting.hidden = !offered;
    drawWays();
    // What a session new to the notebook may do is the account's to say: drawn again once it is known.
    if (H.lists) drawE2e();
  };

  const change = async (run) => {
    const result = await run({ call: connector.call, device: H.device, held: H.held, lists: H.lists });
    await connector.adopt(result.held);
    return result;
  };
  /**
   * This browser's own change of "End-to-end encryption" is nothing to tell its reader of later: what
   * it has seen is brought up to the change at once (`settingSeen`), not left for the next look.
   */
  const sawOwn = async ({ on, ids }) => {
    const seen = await db.get("seen");
    if (Array.isArray(seen)) await db.set({ seen: settingSeen(seen, { on, ids }) });
  };
  /**
   * A change of key that may make a recovery code: kept before the request, dropped on a refusal, shown
   * after. `setting` is { on } where the change turns "End-to-end encryption" on; `codeDone` is what the
   * home says once the code is confirmed.
   */
  const changeWithCode = async (run, done, { setting = null, codeDone = WORDS.codeDone } = {}) => {
    const groups = groupsToAsk(random(ctx));
    let result;
    try {
      result = await change((rest) => run({ ...rest, random: random(ctx), keep: async ({ code, notebook }) => db.set({ code: await sealCode(H.device, code, groups, notebook) }) }));
    } catch (error) {
      if (error instanceof AccountRefusal || error instanceof AccountStop) await db.set({ code: undefined });
      throw error;
    }
    if (setting) await sawOwn({ on: setting.on, ids: result.added.map((holder) => holder.id) });
    if (result.code) return showCode(ctx, { code: result.code, groups, after: () => showHome(ctx, codeDone) });
    return again(done);
  };

  /** A question in the place of the button that asked it (`askInPlace`, ./ui.js). */
  const ask = (holder, opener, options) => askInPlace(ui, holder, { ...options, opener });

  /** Where the key lives, inside the option: "Follows my account" or "This device only," and the switch between them. */
  const keyBox = () => {
    const where = whereKeyLives(H.lists);
    const box = h("div", { class: "account__row" }, h("p", { text: where === "account" ? WORDS.keyAccount : WORDS.keyDevice }));
    const opener = h("button", { type: "button", class: "account__button account__button--quiet kit-btn kit-btn--tinted", text: where === "account" ? WORDS.keyToDevice : WORDS.keyToAccount });
    opener.addEventListener("click", () =>
      where === "account"
        ? ask(box, opener, { ask: WORDS.keyToDeviceAsk, yes: WORDS.keyToDeviceYes, onYes: () => changeWithCode(switchToDeviceOnly, WORDS.keyChanged) })
        : ask(box, opener, {
            ask: WORDS.keyToAccountAsk,
            yes: WORDS.keyToAccountYes,
            onYes: async () => {
              const got = await passkeyOutput(ctx, syncedPasskeys(S.account).map((way) => fromBase64url(way.credential)));
              if (!got) return ui.warn(WORDS.followFailed);
              await addHolder({ call: connector.call, held: H.held, lists: H.lists, want: { kind: "passkey", credential: got.id, prf: got.output }, random: random(ctx) });
              await again(WORDS.keyNowAccount);
            },
          }),
    );
    // A holder of a kind this version doesn't know: it switches nothing that rests on knowing every holder.
    if (!H.lists.unknownKinds && (where === "account" || syncedPasskeys(S.account).length)) box.append(opener);
    return box;
  };

  /** Turning the option on: the question, the choice of where the key lives, and then the new recovery code. */
  const askTurnOn = (box, opener) => {
    if (box.querySelector(".account__confirm")) return;
    const carried = whereKeyLives(H.lists) === "account"; // a passkey carries the key already, and is kept
    const choices = keyChoices("account-e2e", { canFollow: carried || syncedPasskeys(S.account).length > 0 });
    askInPlace(ui, box, {
        opener,
        ask: WORDS.e2eOnAsk,
        more: choices.form,
        yes: WORDS.e2eOnYes,
        onYes: async () => {
          const where = choices.where();
          let passkey = null;
          if (where === "account" && !carried) {
            const got = await passkeyOutput(ctx, syncedPasskeys(S.account).map((way) => fromBase64url(way.credential)));
            if (!got) return ui.warn(WORDS.followFailed);
            passkey = { credential: got.id, prf: got.output };
          }
          return changeWithCode((rest) => turnOnEndToEnd({ ...rest, where, passkey }), WORDS.e2eNowOn, { setting: { on: true }, codeDone: WORDS.e2eNowOn });
        },
    });
  };

  /** Turning the option off: the service is given a spare key again. The key doesn't change. */
  const turnOff = async () => {
    const made = await turnOffEndToEnd({ call: connector.call, held: H.held, lists: H.lists, serviceKey: S.account?.serviceKey, random: random(ctx) });
    await sawOwn({ on: false, ids: [made.holder.id] });
    await again(WORDS.e2eNowOff);
  };

  /**
   * "End-to-end encryption," on or off, with where the key lives inside it (step SK4). The setting is
   * read from the holder cards this browser opened (`lists.endToEnd`), never from the service's word.
   */
  const drawE2e = () => {
    const on = H.lists.endToEnd;
    const parts = [h("p", { text: on ? WORDS.e2eOn : WORDS.e2eOff })];
    const row = h("div", { class: "account__row" });
    if (on) {
      parts.push(h("h3", { class: "account__subhead", text: WORDS.keyTitle }), keyBox());
      // Turning it off seals a spare key to the service's key: a deployment that names none can keep none.
      if (S.account?.serviceKey) {
        const opener = h("button", { type: "button", class: "account__button account__button--quiet kit-btn kit-btn--tinted", text: WORDS.e2eTurnOff });
        opener.addEventListener("click", () => ask(row, opener, { ask: WORDS.e2eOffAsk, yes: WORDS.e2eOffYes, onYes: turnOff }));
        row.append(opener);
        parts.push(row);
      }
    } else {
      const until = newUntil(S.account);
      if (H.lists.unknownKinds) row.append(h("p", { class: "account__hint", text: WORDS.e2eUpdate }));
      // A session that is new to the notebook can't turn it on yet, and is told when it can.
      else if (until) row.append(h("p", { class: "account__hint", text: newSessionWords(until, ctx.locale, "e2e") }));
      else {
        const opener = h("button", { type: "button", class: "account__button account__button--quiet kit-btn kit-btn--tinted", text: WORDS.e2eTurnOn, "data-account-e2e-on": true });
        opener.addEventListener("click", () => askTurnOn(row, opener));
        row.append(opener);
      }
      parts.push(row);
      // A passkey left carrying the key from a time the option was on still opens the notebook, so it is said.
      if (whereKeyLives(H.lists) === "account" && !H.lists.unknownKinds) {
        const left = h("div", { class: "account__row" }, h("p", { text: WORDS.leftPasskey }));
        const opener = h("button", { type: "button", class: "account__button account__button--quiet kit-btn kit-btn--tinted", text: WORDS.leftPasskeyStop });
        opener.addEventListener("click", () => ask(left, opener, { ask: WORDS.leftPasskeyAsk, yes: WORDS.leftPasskeyYes, onYes: () => changeWithCode(switchToDeviceOnly, WORDS.keyChanged) }));
        left.append(opener);
        parts.push(left);
      }
    }
    e2e.replaceChildren(e2e.firstChild, ...parts);
  };

  const drawDevices = () => {
    const list = h("ul", { class: "account__list" });
    for (const entry of H.lists.devices) {
      const own = entry.id === H.device.id;
      const row = h("li", { class: "account__item" });
      if (!entry.opens) {
        row.append(h("p", { class: "account__hint", text: WORDS.unknownDevice }));
        list.append(row);
        continue;
      }
      row.append(h("p", { class: "account__item-name", text: entry.name }), h("p", { class: "account__hint", text: deviceLine({ platform: entry.platform, added: entry.added, own, locale: ctx.locale }) }));
      if (own) {
        const opener = h("button", { type: "button", class: "account__button account__button--quiet kit-btn kit-btn--plain", text: WORDS.rename });
        opener.addEventListener("click", () => {
          if (row.querySelector(".account__field")) return;
          const name = field(WORDS.renameLabel, { id: "account-device-name", maxlength: "60", value: entry.name });
          // The field's one answer, tinted (BVJ, 2026-12-19: plain is for a tertiary button only).
          const save = button(ui, WORDS.save, async () => {
            const next = cleanName(name.input.value);
            if (!next || next === entry.name) return again();
            await renameDevice({ call: connector.call, device: H.device, held: H.held, lists: H.lists, name: next });
            await again(renamedWords(next));
          }, { kind: "tinted" });
          row.append(name.row, h("div", { class: "account__actions" }, save));
          name.input.focus();
        });
        row.append(opener);
      } else {
        const opener = h("button", { type: "button", class: "account__button account__button--quiet kit-btn kit-btn--plain", text: WORDS.remove, "aria-label": `${WORDS.remove} ${entry.name}` });
        opener.addEventListener("click", () => {
          // By default a removed device comes back by signing in, so the question says so, and offers the
          // option that keeps it out (the spec's "What removing a device means, under each choice").
          const spare = !H.lists.endToEnd;
          const offer = spare && e2e.querySelector("[data-account-e2e-on]") ? turnOnOffer(row, opener) : null;
          ask(row, opener, {
            ask: removeAsk(entry.name, { spare }),
            more: offer,
            yes: WORDS.removeYes,
            kind: "danger",
            onYes: () => changeWithCode((rest) => removeDevices({ ...rest, ids: [entry.id] }), WORDS.keyChanged),
          });
        });
        row.append(opener);
      }
      list.append(row);
    }
    const add = h("div", { class: "account__add" });
    drawAdd(add);
    // The record of hand-overs: every time a sign-in was given the key, the ones this browser announced
    // and the ones it didn't (its own, and those from before it joined).
    const record = handOvers(H.lists);
    const handed = record.length
      ? h(
          "div",
          { class: "account__handed" },
          h("h3", { class: "account__subhead", text: WORDS.handedTitle }),
          h("p", { class: "account__hint", text: WORDS.handedLede }),
          h(
            "ul",
            { class: "account__list" },
            record.map((line) => h("li", { class: "account__item" }, h("p", { class: "account__item-name", text: line.name ?? WORDS.handedGone }), h("p", { class: "account__hint", text: handedLine(line, ctx.locale) }))),
          ),
        )
      : null;
    devices.replaceChildren(devices.firstChild, list, add, ...(handed ? [handed] : []));
  };

  /**
   * Beside the question that removes a device: turning the option on instead, which opens its own question
   * above. The question it leaves gives its row's Remove back.
   */
  const turnOnOffer = (row, remove) => {
    const go = h("button", { type: "button", class: "account__button account__button--plain kit-btn kit-btn--tinted", text: WORDS.e2eTurnOn });
    go.addEventListener("click", () => {
      row.querySelector(".account__confirm")?.remove();
      remove.hidden = false;
      const opener = e2e.querySelector("[data-account-e2e-on]");
      opener?.scrollIntoView?.({ block: "center" });
      opener?.click();
    });
    return h("div", { class: "account__offer" }, h("p", { class: "account__hint", text: WORDS.removeOffer }), go);
  };

  /**
   * "Add a device": the code the new device shows is typed here, or this one shows a code for it.
   * `note` is said above the field and describes it: a link's code is never filled in here (SEC9-1).
   */
  let stopShown = null;
  const drawAdd = (add, { note = null, open = false } = {}) => {
    stopShown?.();
    // By default a new device needs no approval: it signs in. The code's field stays within reach, folded,
    // for a device that shows one all the same (the spare key didn't pass its checks there, say).
    const spare = !H.lists.endToEnd && !H.lists.replaceSpareKey;
    const until = spare ? newUntil(S.account) : null;
    const reset = () => drawAdd(add, { open: true });
    const entry = field(WORDS.addDeviceLabel, { id: "account-add-code", maxlength: "24" });
    const said = note ? h("p", { id: "account-add-note", class: "account__note", text: note }) : null;
    if (said) entry.input.setAttribute("aria-describedby", "account-add-note");
    const confirm = (found, { shown = false } = {}) => {
      add.replaceChildren(
        confirmBox(ui, {
          ask: addQuestion(found, { shown }),
          yes: WORDS.addDeviceYes,
          onYes: async () => {
            await grant({ call: connector.call, held: H.held, found });
            await again(WORDS.addDeviceDone);
          },
          // The question is gone with its Cancel, so focus goes back to the field it came from.
          onCancel: () => {
            reset();
            add.querySelector("input")?.focus();
          },
        }),
      );
      focusConfirm(add);
    };
    const find = button(ui, WORDS.addDeviceFind, async () => {
      let code;
      try {
        code = readApprovalCode(entry.input.value);
      } catch {
        return ui.warn(WORDS.addDeviceNone);
      }
      let found;
      try {
        found = await findRequest({ call: connector.call, code });
      } catch (error) {
        if (error instanceof AccountStop && error.why === "approvalGone") return ui.warn(WORDS.addDeviceNone);
        throw error;
      }
      confirm(found);
    }, { kind: "tinted" });
    const show = button(ui, WORDS.showCode, async () => {
      const code = random(ctx)(10);
      add.replaceChildren(h("p", { text: WORDS.showCodeLede }), codeFigure(code, ctx.win.location.origin), h("p", { class: "account__wait", text: WORDS.joinWaiting }), button(ui, WORDS.cancel, reset, { kind: "tinted" }));
      stopShown = poll(
        ctx,
        async () => {
          let found;
          try {
            found = await findRequest({ call: connector.call, code });
          } catch (error) {
            if (error instanceof AccountStop && error.why === "approvalGone") return false; // not asked yet
            throw error;
          }
          confirm(found, { shown: true });
          return true;
        },
        (error) => {
          add.replaceChildren(h("p", { class: "account__note", text: failureWords(error) }), button(ui, WORDS.startAgain, reset, { kind: "tinted" }));
        },
      );
    });
    const head = h("h3", { class: "account__subhead", text: WORDS.addDevice });
    const form = [h("p", { class: "account__hint", text: WORDS.addDeviceLede }), ...(said ? [said] : []), entry.row, h("div", { class: "account__actions" }, find, show)];
    if (!spare) {
      add.replaceChildren(head, ...form);
      return entry.input;
    }
    // A session that is new to the notebook approves no device, and is told when it can.
    const inside = until ? [h("p", { class: "account__hint", text: newSessionWords(until, ctx.locale, "device") })] : form;
    add.replaceChildren(
      head,
      h("p", { class: "account__hint", text: WORDS.addDeviceSpare }),
      h("details", { class: "account__more-ways", open: open || note ? true : null }, h("summary", { text: WORDS.addDeviceCode }), ...inside),
    );
    return until ? null : entry.input;
  };

  const drawRecovery = () => {
    const has = hasRecoveryCode(H.lists);
    // By default a code is here only from a time the option was on: it still opens the notebook, so it is said.
    const box = h("div", { class: "account__row" }, h("p", { text: has ? (H.lists.endToEnd ? WORDS.recoveryHave : WORDS.recoveryLeft) : WORDS.recoveryNone }));
    const until = newUntil(S.account);
    if (until) {
      // A new code is a new holder, which a session that is new to the notebook can't add yet.
      box.append(h("p", { class: "account__hint", text: newSessionWords(until, ctx.locale, "recovery") }));
      recovery.replaceChildren(recovery.firstChild, box);
      return;
    }
    const opener = h("button", { type: "button", class: "account__button account__button--quiet kit-btn kit-btn--tinted", text: has ? WORDS.recoveryNew : WORDS.recoveryFirst });
    opener.addEventListener("click", () => {
      if (has) return ask(box, opener, { ask: WORDS.recoveryNewAsk, yes: WORDS.recoveryNewYes, onYes: () => changeWithCode(newRecoveryCode, WORDS.keyChanged) });
      // A first code needs no change of key: a holder is added under the key there is.
      return ui.run(opener, async () => {
        const groups = groupsToAsk(random(ctx));
        let made;
        try {
          made = await addHolder({
            call: connector.call,
            held: H.held,
            lists: H.lists,
            want: { kind: "recovery" },
            random: random(ctx),
            keep: async ({ code, notebook }) => db.set({ code: await sealCode(H.device, code, groups, notebook) }),
          });
        } catch (error) {
          if (error instanceof AccountRefusal) await db.set({ code: undefined });
          throw error;
        }
        showCode(ctx, { code: made.code, groups, after: () => showHome(ctx, WORDS.codeDone) });
      });
    });
    box.append(opener);
    recovery.replaceChildren(recovery.firstChild, box);
  };

  const drawWays = () => {
    const list = h("ul", { class: "account__list" });
    const carrying = new Set((H.lists?.holders ?? []).filter((holder) => holder.opens && holder.kind === "passkey").map((holder) => holder.credential));
    // A session that is new to the notebook adds and removes no way to sign in, and is told when it can.
    const until = newUntil(S.account);
    for (const way of S.account?.ways ?? []) {
      const parts = [dayWords(way.added, ctx.locale) ? `added ${dayWords(way.added, ctx.locale)}` : null, way.credential && carrying.has(way.credential) ? WORDS.wayCarries : null].filter(Boolean);
      const row = h("li", { class: "account__item" }, h("p", { class: "account__item-name", text: wayWords(way.kind) }), parts.length ? h("p", { class: "account__hint", text: parts.join(", ") }) : null);
      if (!until) {
        row.append(
          button(
            ui,
            WORDS.remove,
            async () => {
              await removeWay(connector.call, way.id);
              await ctx.refresh();
              await again(WORDS.wayRemoved);
            },
            { "aria-label": `${WORDS.remove} ${wayWords(way.kind)}` },
          ),
        );
      }
      list.append(row);
    }
    // A suspended account is refused every change to its ways in, so none is offered (the stop says why).
    const suspended = connector.status()?.state === "suspended";
    if (until || suspended) {
      ways.replaceChildren(ways.firstChild, list, until && !suspended ? h("p", { class: "account__hint", text: newSessionWords(until, ctx.locale, "ways") }) : null);
      ways.hidden = !S.account || suspended;
      return;
    }
    // A passkey, Apple, and Google are three ways of one kind, each tinted (BVJ, 2026-12-19: plain is tertiary).
    const add = button(ui, WORDS.wayAdd, async () => {
      await addPasskeyWay({ call: connector.call, credentials: ctx.credentials(), prfInput: await prfBytes() });
      await ctx.refresh();
      await again(WORDS.wayAdded);
    }, { kind: "tinted" });
    const actions = h("div", { class: "account__actions" }, add);
    ways.replaceChildren(ways.firstChild, list, actions);
    ways.hidden = !S.account;
    // Apple and Google, where each is on and the account doesn't have it yet (page.js, "Apple and Google").
    ctx.providers().then(
      (offered) => {
        if (!alive() || !actions.isConnected) return;
        const has = new Set((S.account?.ways ?? []).map((way) => way.kind));
        for (const provider of offered) {
          if (!has.has(provider)) actions.append(button(ui, provider === "apple" ? WORDS.wayAddApple : WORDS.wayAddGoogle, () => ctx.leaveFor(provider, "way"), { kind: "tinted" }));
        }
      },
      () => {},
    );
  };

  /**
   * What this device hasn't told its reader about: a device that joined, a sign-in that was handed the
   * key, a new way to open the notebook, "End-to-end encryption" turned on or off.
   */
  const drawNews = async () => {
    const seen = await db.get("seen");
    const all = seenIn(H.lists);
    if (!Array.isArray(seen)) return db.set({ seen: all });
    const items = news({ lists: H.lists, seen, own: H.device.id });
    if (!items.length) {
      // Nothing to tell: whatever is unseen is this browser's own doing, and is taken as seen.
      if (all.length !== seen.length || all.some((token) => !seen.includes(token))) await db.set({ seen: all });
      return undefined;
    }
    const box = h(
      "div",
      { class: "account__notice", role: "group" },
      h("ul", {}, items.map((item) => h("li", { text: newsWords(item, ctx.locale, { own: H.device.id }) }))),
      // A sign-in that opened the notebook is followed by where to act on it.
      items.some(isSignInNews) ? h("p", { text: WORDS.handedWhere }) : null,
    );
    // Tinted, as the bar's "OK" beside "Review" is: a box's one answer is never plain (BVJ, 2026-12-19).
    box.append(
      button(
        ui,
        WORDS.ok,
        async () => {
          await db.set({ seen: all });
          box.remove();
        },
        { kind: "tinted" },
      ),
    );
    said.replaceChildren(box);
    return undefined;
  };

  const loadLists = async () => {
    if (H.loading || H.lists) return;
    H.loading = true;
    try {
      const held = await connector.keyring();
      const device = connector.device();
      if (!held || !device) return;
      let lists = await readLists({ call: connector.call, held });
      // A dead spare key is replaced at this browser's next chance, and this read is one.
      lists = (await mendSpareKey({ call: connector.call, held, lists, random: random(ctx) })) ?? lists;
      if (!alive()) return;
      Object.assign(H, { lists, held, device });
      drawE2e();
      drawDevices();
      drawRecovery();
      drawWays();
      // The notice is read before anything is shown, so it, the three sections, and what is under them
      // arrive together. A stop that came while it was read keeps the three hidden, as `onStatus` left them.
      await drawNews();
      if (!alive()) return;
      if (!needsReader(connector.status()?.state)) for (const part of needOpen) part.hidden = !shows(part);
      settle();
      // Where the key lives is known now: a sign-out question already open says what coming back takes.
      reask?.();
      // A link's code on a browser that already has the notebook (SEC9-1; BVJ, 2026-11-26). A computer
      // can't scan, so a link reaches it only by being sent or pasted, which is how a stolen sign-in
      // would ask for the keyring: the code is dropped, and the reader types the one the new device shows.
      if (S.pendingCode) {
        S.pendingCode = null;
        const add = devices.querySelector(".account__add");
        const input = add ? drawAdd(add, { note: WORDS.addDeviceLink }) : null;
        add?.scrollIntoView?.({ block: "center" });
        input?.focus();
      }
    } catch (error) {
      // Not open yet (the first pass hasn't proved the key): the next status tries again.
      if (error instanceof AccountRefusal && (error.is("not_open") || error.is("sign_in"))) return;
      // Anything else is said, and the lists aren't coming: the rest of the home shows.
      if (alive()) ui.fail(error);
      settle();
    } finally {
      H.loading = false;
    }
  };

  let lastState = null;
  const onStatus = async (status) => {
    if (!alive()) return off();
    reask?.();
    const state = status?.state;
    const stopped = needsReader(state);
    if (stopped) {
      if (state !== lastState) stop.replaceChildren(stopPart(ctx, status));
      for (const part of needOpen) part.hidden = true;
      // A suspended account is refused every change to its ways in: hidden at once, before the account is read again.
      if (state === "suspended") ways.hidden = true;
      settle(); // nothing that needs the key is offered while a stop stands, so nothing more is coming
    } else {
      stop.replaceChildren();
      if (state === "upToDate" || state === "syncing") {
        // The account as it was read before this sign-in opened the notebook says nothing of whether it is
        // new to it (a sign-in that ran out, signed in again here). It is read again before the sections
        // that need to know are drawn, or they would offer what the service refuses.
        if (!H.lists && S.account && S.account.session?.open !== true) {
          try {
            await ctx.refresh();
          } catch {
            /* offline: the parts that need the account stay as they are */
          }
          if (!alive()) return off();
          drawAccount();
        }
        await loadLists();
      }
      // Offline, slowed, or a pass that failed: the lists wait on a pass that isn't running.
      else if (state !== "starting") settle();
    }
    if (state !== lastState && (state === "upToDate" || stopped)) {
      lastState = state;
      if (!S.account || stopped) {
        try {
          await ctx.refresh();
        } catch {
          /* offline: the parts that need the account stay as they are */
        }
        if (alive()) drawAccount();
      }
    }
    lastState = state;
  };
  let off = () => {};

  for (const part of needOpen) part.hidden = true;
  try {
    await ctx.refresh();
  } catch {
    /* offline: the status line says so */
  }
  if (!alive()) return;
  drawAccount();
  // The header's “Sign out” comes here to be asked (header-entry.js): the question opens, and the address
  // loses its mark. Pressed on this page, the link only changes the address, so that is heard too.
  // It opens once the home has filled in (`settle`), never before, so it doesn't move under the pointer.
  ctx.offSignOutLink?.();
  const askSignOut = () => {
    if (!alive() || !end.isConnected || ctx.win.location.hash !== "#sign-out") return;
    try {
      ctx.win.history.replaceState(ctx.win.history.state, "", ctx.win.location.pathname + ctx.win.location.search);
    } catch {
      /* the address keeps its mark; the question is asked all the same */
    }
    if (settled) openSignOut();
    else wantSignOut = true;
  };
  ctx.win.addEventListener("hashchange", askSignOut);
  ctx.offSignOutLink = () => ctx.win.removeEventListener("hashchange", askSignOut);
  askSignOut();
  // The sync is heard only from here, once the account's own parts are drawn, so the lists can't arrive
  // above a part that is still to come. The status as it stands now is read first.
  off = connector.subscribe(onStatus);
  await onStatus(connector.status());
}
