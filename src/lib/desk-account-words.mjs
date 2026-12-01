// src/lib/desk-account-words.mjs
//
// Every sentence the account pages show (the plan's step 4h), and the small
// pure rules beside them: what a device is first called, how a stop is
// worded, where the switch points. No DOM and no imports, so the words are
// tested without a browser (test/desk-account-words.test.js holds them to
// the site's conventions: curly quotes, no em dashes) and a page that holds
// no notebook can load them alone.
//
// THE WORDING IS CLAUDE'S PROPOSAL. BVJ chose the design on 2026-11-24 (the
// screens, what each offers, and that "no account" is plainly an option).
// Step 4j settled the first-time choice's words (BVJ, 2026-11-25): the titles
// "Follows my account" and "This device only" stay, each body says what the
// passkey can do under it, and "Create an account" names the Terms of Use. A
// new sentence here is a new thing to show BVJ.

/* ── The switch ─────────────────────────────────────────────────────────── */

/**
 * Accounts are closed for every reader until launch. One browser opens them
 * with `?account=preview` (or `?account=local`, on a page served from this
 * computer, for `wrangler dev`), and `?account=off` closes them again. The
 * choice is kept in local storage under SWITCH_KEY, which /privacy names,
 * and retires when accounts open, as Study's own switch (`lit-desk-preview`)
 * did when Study opened (Featherboa's Phase 14).
 */
export const SWITCH_KEY = "lit-desk-account";
export const SWITCH_PARAM = "account";
/** The switch's values, and the service each one names (a key of SERVICES in desk-sync-link.mjs). */
export const SWITCH_VALUES = Object.freeze(["preview", "local"]);

/** What `?account=` asks for: "preview", "local", "off", or null when the address says nothing readable. */
export function readSwitchParam(search) {
  let value = null;
  try {
    value = new URLSearchParams(search ?? "").get(SWITCH_PARAM);
  } catch {
    return null;
  }
  if (value === "off") return "off";
  return SWITCH_VALUES.includes(value) ? value : null;
}

/* ── A device's first name ──────────────────────────────────────────────── */

const BROWSERS = [
  [/\bEdg(?:e|A|iOS)?\//, "Edge"],
  [/\bOPR\//, "Opera"],
  [/\bFirefox\/|\bFxiOS\//, "Firefox"],
  [/\bChrome\/|\bCriOS\//, "Chrome"],
  // Every WebKit and Chromium browser ends its line with "Safari/"; only Safari itself says "Version/" before it.
  [/\bVersion\/[\d.]+ (?:Mobile\/\w+ )?Safari\//, "Safari"],
];
const SYSTEMS = [
  [/\biPhone\b/, "iPhone"],
  [/\biPad\b/, "iPad"],
  [/\bAndroid\b/, "Android"],
  [/\bCrOS\b/, "ChromeOS"],
  [/\bWindows\b/, "Windows"],
  [/\bMac OS X\b|\bMacintosh\b/, "Mac"],
  [/\bLinux\b/, "Linux"],
];

/**
 * What a device is called until its reader renames it: its browser and its
 * system ("Chrome on Windows"; BVJ, 2026-11-24). At most 60 characters, as a
 * card's name is kept.
 */
export function deviceName(userAgent) {
  const ua = String(userAgent ?? "");
  const browser = BROWSERS.find(([test]) => test.test(ua))?.[1];
  const system = SYSTEMS.find(([test]) => test.test(ua))?.[1];
  if (browser && system) return `${browser} on ${system}`;
  return browser ?? (system ? `A browser on ${system}` : "A web browser");
}

/** The longest name a device may be given here. */
export const NAME_MAX = 60;

/**
 * A typed device name, trimmed and cut to what a card keeps; null when nothing is left.
 * A lone surrogate is dropped (one pasted, or half of a pair the cut split), since a card
 * holding one is refused when it is sealed (`json`); with the `u` flag a whole pair never
 * matches. The cut counts UTF-16 units, as the field's maxlength does.
 */
export function cleanName(typed) {
  const tidy = String(typed ?? "").replace(/[\uD800-\uDFFF]/gu, "").replace(/\s+/g, " ").trim();
  const name = tidy.slice(0, NAME_MAX).replace(/[\uD800-\uDBFF]$/, "").trim();
  return name || null;
}

/* ── Small words ────────────────────────────────────────────────────────── */

const PLATFORM_WORDS = { ios: "iPhone or iPad", android: "Android", web: "Website" };
/** A device's platform, as its card says it. */
export const platformWords = (platform) => PLATFORM_WORDS[platform] ?? "Another device";

const WAY_WORDS = { passkey: "Passkey", apple: "Apple", google: "Google", preview: "The preview’s sign-in" };
/** A way to sign in, as a row names it. */
export const wayWords = (kind) => WAY_WORDS[kind] ?? "Another way to sign in";

const SIGNED_IN_WITH = { passkey: "a passkey", apple: "Apple", google: "Google", preview: "the preview’s sign-in" };
/** "Signed in with a passkey." */
export const signedInWords = (kind) => `Signed in with ${SIGNED_IN_WITH[kind] ?? "your account"}.`;

/** "November 24, 2026", in the reader's own language and time zone; "" for no date. */
export function dayWords(iso, locale) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric" }).format(date);
}

/* ── The sentences ──────────────────────────────────────────────────────── */

export const HELP_KEPT = "/study/help/#ways-to-keep";
export const HELP_COPIES = "/study/help/#copies";
/** The Terms of Use, named under "Create an account" (step 4j). */
export const TERMS_HREF = "/terms/";
export const ACCOUNT_PATH = "/account/";
export const CONNECT_PATH = "/account/connect/";

export const WORDS = Object.freeze({
  loading: "Loading your account…",
  working: "Working…",

  /* Signed out */
  signInTitle: "Sign in",
  signInLede:
    "An account keeps your notebook in step across your devices. Your notebook is locked on your devices before it is sent, with a key we never have, so we can’t read it.",
  signInPasskey: "Sign in with a passkey",
  // Labels drop the article after their verb (Featherboa's CT-05) but for four
  // quoted elsewhere: this one by /privacy, and "Start a new notebook," "Show a
  // code for the new device instead," and "Make a new recovery code" by the
  // encryption spec or the apps' file (test/featherboa-labels.test.js).
  create: "Create an account",
  /* Apple and Google: shown only once each has a client id (desk-account-providers.mjs) */
  signInApple: "Sign in with Apple",
  signInGoogle: "Sign in with Google",
  providerStale: "That sign-in didn’t finish, so nothing was changed. Try again.",
  providerCanceled: "The sign-in was closed before it finished. Nothing was changed.",
  createNote:
    "Creating an account makes a passkey, which your browser or password manager keeps for you. There is no password, and we don’t ask for your name or email address.",
  /* One sentence after createNote, with the Terms of Use as its link (step 4j). */
  createTermsBefore: "Creating an account means you agree to the",
  createTermsLink: "Terms of Use",
  createTermsAfter: "and are old enough to have one.",
  noPasskeys: "This browser can’t use passkeys, so it can’t sign in here. Try a current version of Chrome, Edge, Safari, or Firefox.",
  noAccountTitle: "You don’t need an account",
  noAccountBody:
    "Your notebook works without one. It stays in this browser, and you keep it safe by backing it up to a file, which you can merge into the notebook on any computer.",
  noAccountKept: "Where your notebook is kept",
  noAccountCopies: "Backing up your notebook",
  signedOutNow: "You’re signed out. Your notebook is still in this browser.",
  deletedNow: "Your account was deleted. The notebook in this browser is still here.",
  check: "One more step before your account is made: a quick check that you’re a person.",

  /* The account's basics */
  basicsTitle: "Your account",
  // Where the notebook can be opened, in Study's sentence for a phone or
  // tablet (SMALL_SCREEN_LINE in app-platform.mjs, repeated here since this
  // module imports nothing; SITE-FEATHERBOA.md, "Small screens"; SM-09).
  // test/featherboa-small-screens.test.js holds the two together.
  phoneHasNotebook:
    "Your account has a synced notebook. Study is made for a computer. On a phone or tablet, the free LIT Bible app keeps your notes, highlights, and bookmarks.",
  phoneNoNotebook:
    "Your account has no notebook yet. Study is made for a computer. On a phone or tablet, the free LIT Bible app keeps your notes, highlights, and bookmarks.",
  signOut: "Sign out",
  signOutBasics: "Signing out ends this sign-in. Nothing in your account changes.",
  signOutLinked: "Signing out stops syncing here and takes this browser off your notebook’s devices. Your notebook stays in this browser.",
  signOutDeviceOnly: "To sync here again, you’ll need your recovery code or approval from another of your devices.",
  signOutConfirm: "Sign out of this browser",
  cancel: "Cancel",

  /* Deleting */
  deleteTitle: "Delete your account",
  deleteSignIn: "Sign in to the account you want to delete. Nothing is deleted until you choose “Delete account…” and confirm.",
  deleteOpen: "Delete account…",
  deleteAtOnce:
    "This deletes your account and the synced copy of your notebook now, for every device. It can’t be undone. The notebook on each of your devices stays where it is.",
  deleteWaits:
    "This sign-in hasn’t opened your notebook, so the request waits seven days. Every device that holds your notebook shows the request, and any of them can cancel it. After seven days your account and the synced copy of your notebook are deleted.",
  deleteNow: "Delete my account",
  deleteAsk: "Ask to delete my account",
  deleteMore: "What is deleted, and what stays",
  cancelRequest: "Cancel the request",
  canceled: "The request was canceled.",

  /* Setup */
  setupTitle: "Set up your synced notebook",
  setupLede: "Your notebook is locked with a key before it leaves this browser. Choose where that key lives.",
  followTitle: "Follows my account",
  followBody:
    "Your passkey carries the key. Sign in on a new device with the same passkey, and your notebook opens there. Anyone who can use your passkey can open it too.",
  followOff: "Your passkey can’t carry the key in this browser, so this choice isn’t offered here.",
  deviceTitle: "This device only",
  deviceBody:
    "The key stays on the devices you add. A new device joins when one you already use approves it, or with your recovery code. Your passkey only signs you in.",
  setupNext: "Either way, you’ll get a recovery code next.",
  setupContinue: "Continue",
  setupLegend: "Where the key lives",
  followFailed: "Your passkey didn’t give this browser what it needs to carry the key. You can choose “This device only,” or try again.",

  /* The recovery code */
  codeTitle: "Your recovery code",
  codeLede:
    "This code opens your notebook if you ever lose your devices or your passkey. Save it somewhere safe and private. We never see it, so we can’t send it to you later.",
  codeCopy: "Copy",
  codeCopied: "Copied.",
  codePrint: "Print",
  codeSaved: "I’ve saved it",
  codeCheckTitle: "Check your recovery code",
  codeCheckLede: "To be sure it was saved, type two of its groups.",
  codeShowAgain: "Show code again",
  codeFinish: "Finish",
  codeWrong: "That doesn’t match the code. Check what you saved and try again.",
  codeDone: "Your recovery code is saved.",
  codeUnreadable: "This browser can’t show the recovery code again. Make a new one below, so that you have one saved.",

  /* Joining */
  joinTitle: "Open your notebook in this browser",
  joinLede: "Your account already has a synced notebook. This browser needs the notebook’s key before it can open it.",
  joinPasskey: "Use my passkey",
  joinPasskeyNo: "That passkey can’t open your notebook in this browser. Try one of the other ways.",
  joinApprove: "Approve from another device",
  joinApproveLede:
    "On a device that already has your notebook, open your account (in the app: Settings, then Account), choose “Add a device,” and enter this code or scan it. The code works for 10 minutes.",
  joinWaiting: "Waiting for the other device…",
  joinTypeInstead: "Enter a code from the other device instead",
  joinTypeLabel: "The code the other device shows",
  joinRecovery: "Use my recovery code",
  joinRecoveryLabel: "Recovery code",
  joinOpen: "Open my notebook",
  joinGone: "That code ran out. Start again for a new one.",
  joinForged: "That approval didn’t come from a device that saw your code, so nothing was accepted. Start again.",
  joinOther:
    "The notebook in this browser was syncing with a different account’s notebook. If you go on, it joins this account’s notebook instead, and the notes in this browser are added to it.",
  joinOtherYes: "Join this notebook",
  joined: "This browser has joined your notebook.",
  /* Starting a new notebook, for a reader with no way left to open the old one */
  joinCant: "I can’t do any of these",
  replaceTitle: "Start a new notebook",
  replaceLede:
    "If you have lost every device and have no passkey or recovery code that opens your notebook, no one can open it, and we can’t either. You can start a new notebook in its place. The request waits seven days, and any device that can still open the old notebook can cancel it. After that, come back to this page to set the new one up, and the notebook in this browser goes into it.",
  replaceAsk: "Ask to start a new notebook",
  replaceAsked: "Your request is recorded. Nothing changes for seven days.",
  startAgain: "Start again",
  tryAgain: "Try again",
  ok: "OK",

  /* Home */
  homeTitle: "Your account",
  syncTitle: "Sync",
  keyTitle: "Where your notebook’s key lives",
  keyAccount: "Follows your account. Your passkey carries the key, so signing in with it on a new device opens your notebook there.",
  keyDevice: "This device only. The key stays on your devices, and a new one joins by approval or with your recovery code.",
  keyToDevice: "Switch to this device only…",
  keyToDeviceAsk:
    "Your passkey will stop carrying the key, and the key is changed. Your passkey still signs you in. A new device will join by approval or with your recovery code.",
  keyToDeviceYes: "Switch to this device only",
  keyToAccount: "Let my passkey carry the key…",
  keyToAccountAsk: "Your passkey will carry the key, so signing in with it on a new device opens your notebook there. You’ll be asked for your passkey now.",
  keyToAccountYes: "Use my passkey",
  keyChanged: "Done. Your notebook’s key was changed.",
  keyNowAccount: "Done. Your passkey now carries the key.",
  devicesTitle: "Devices",
  thisComputer: "This browser",
  rename: "Rename",
  renameLabel: "This browser’s name",
  save: "Save",
  remove: "Remove",
  removeYes: "Remove device",
  unknownDevice: "A device this browser can’t read. It is removed the next time the key changes.",
  addDevice: "Adding a device",
  addDeviceLede: "On the new device, sign in and choose to join by approval. Then enter the code it shows.",
  addDeviceLabel: "The code the new device shows",
  addDeviceFind: "Continue",
  addDeviceYes: "Add device",
  addDeviceDone: "Added. It can take a moment to show on the new device.",
  addDeviceNone: "No device is waiting with that code. Check the code, and that it hasn’t run out.",
  /* Audit 9, SEC9-1 (BVJ, 2026-11-26): a link's code is never filled in here, and the question says what to approve */
  addDeviceLink: "This browser already has your notebook, so a code from a link isn’t filled in. Type the code the new device is showing.",
  addDeviceHolding: "Approve only a device you’re holding that is showing this code now.",
  addDeviceHoldingShown: "Approve only a device you’re holding, where you just entered or scanned this code.",
  showCode: "Show a code for the new device instead",
  showCodeLede: "On the new device, sign in, choose to join by approval, and enter this code or scan it. The code works for 10 minutes.",
  recoveryTitle: "Recovery code",
  recoveryHave: "You have a recovery code. If you’ve lost it, or someone else may have seen it, make a new one. The old code stops working.",
  recoveryNone: "Your notebook has no recovery code. Make one, so that you can open your notebook if you lose your devices.",
  recoveryNew: "Make a new recovery code",
  recoveryNewYes: "Make new code",
  recoveryFirst: "Make recovery code",
  recoveryNewAsk: "The old code stops working, and your notebook’s key is changed. You’ll see the new code once, and type two of its groups back.",
  waysTitle: "Ways to sign in",
  wayCarries: "carries your notebook’s key",
  wayAdd: "Add passkey",
  wayAddApple: "Add Sign in with Apple",
  wayAddGoogle: "Add Sign in with Google",
  wayAdded: "Added.",
  wayRemoved: "Removed.",
  wayLast: "This is your only way to sign in, so it can’t be removed.",
  wayHolds: "This passkey carries your notebook’s key. Switch to “This device only” first, and then remove it.",
  endTitle: "Sign out or delete",

  /* A stop only the reader can settle */
  stopSignIn: "Sign in again",
  stopJoin: "Join again",
  stopJoinNew: "Join the new notebook",
  stopLeave: "Stop syncing in this browser",
  stopLeaveNote: "Syncing stops here. Your notebook stays in this browser.",
});

/** "Type groups 2 and 5." */
export const codeGroupLabel = (group) => `Group ${group}`;

/**
 * The sign-out box's sentence (AC9-3; BVJ, 2026-11-26). Where the notebook's
 * key does not follow the account (`where` is "device", from whereKeyLives),
 * no passkey can open it again here, so the box says what coming back takes.
 * @param {"account" | "device" | null} [where]
 */
export const signOutAsk = (where) => (where === "device" ? `${WORDS.signOutLinked} ${WORDS.signOutDeviceOnly}` : WORDS.signOutLinked);

/** What Rename says once the name is kept (AC9-2): the name as it was cleaned and saved. */
export const renamedWords = (name) => `Renamed to “${name}.”`;

/** “Remove “Chrome on Windows” from your notebook? …” */
export const removeAsk = (name) =>
  `Remove “${name ?? "this device"}” from your notebook? It stops syncing there, and your notebook’s key is changed so that it can’t open anything new. The notebook already on that device stays on it.`;

/** “Add “Pixel 9” (Android) to your notebook?” */
export const addAsk = (model, platform) => `Add “${model || "a new device"}” (${platformWords(platform)}) to your notebook?`;

/**
 * “Asked 1 minute ago, signed in with a passkey.” `asked` is findRequest's
 * { created, through, time }, all three the service's: the minutes are
 * counted on its clock, so this device's clock can't make a request look
 * new. "" when the service didn't say when.
 */
export function askedWords(asked) {
  const at = Date.parse(asked?.created ?? "");
  const now = Date.parse(asked?.time ?? "");
  if (!Number.isFinite(at) || !Number.isFinite(now)) return "";
  const minutes = Math.max(0, Math.floor((now - at) / 60_000));
  const when = minutes === 0 ? "just now" : `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  const how = SIGNED_IN_WITH[asked?.through];
  return `Asked ${when}${how ? `, signed in with ${how}` : ""}.`;
}

/**
 * The whole question before a device is added (Audit 9, SEC9-1; BVJ,
 * 2026-11-26): what is asking, when and how it asked, and the spec's rule
 * to approve only a device the reader is holding. `shown` is true where this
 * browser showed the code and the new device entered it, false where the
 * reader typed the code the new device shows.
 */
export function addQuestion(found, { shown = false } = {}) {
  const parts = [addAsk(found?.request?.model, found?.request?.platform), askedWords(found?.asked), shown ? WORDS.addDeviceHoldingShown : WORDS.addDeviceHolding];
  return parts.filter(Boolean).join(" ");
}

/** The line under a device's name. */
export function deviceLine({ platform, added, own, locale }) {
  const parts = [platformWords(platform)];
  if (own) parts.unshift(WORDS.thisComputer);
  const day = dayWords(added, locale);
  if (day) parts.push(`added ${day}`);
  return parts.join(", ");
}

/** A request that is waiting its seven days, in a sentence. `waiting` is the service's `{ what, due, mine }`. */
export function waitingWords(waiting, locale) {
  if (!waiting || (waiting.what !== "delete" && waiting.what !== "replace")) return null;
  const what = waiting.what === "delete" ? "delete your account" : "replace your account’s notebook";
  const who = waiting.mine ? "You asked" : "Someone signed in to your account asked";
  const day = dayWords(waiting.due, locale);
  return `${who} to ${what}.${day ? ` It takes effect on ${day}.` : ""}`;
}

/**
 * What a new device or a new way to open the notebook is announced as. `item`
 * is one of `news()`'s (desk-account.mjs); `own` is this device's id, so an
 * approval given here says so (two computers often share a first name,
 * "Chrome on Windows"). `day` writes the day in place of `dayWords`: the
 * notice on a reading page leaves the year out (sync/account-notice.js).
 */
export function newsWords(item, locale, { own = null, day: write = null } = {}) {
  const day = write ? write(item.added) : dayWords(item.added, locale);
  const when = day ? ` on ${day}` : "";
  if (item.what === "device") {
    const name = item.name ? `“${item.name}”` : "A device";
    // Each ending carries its own period: one that closes on a quoted name puts the period inside the quote.
    const approved = own && item.by === own ? ", approved from this browser." : item.byName ? `, approved from “${item.byName}.”` : ", approved from another device.";
    const how = item.how === "approval" ? approved : item.how === "recovery" ? ", with your recovery code." : item.how === "passkey" ? ", with your passkey." : ".";
    return `${name} joined your notebook${when}${how}`;
  }
  const kind = item.kind === "recovery" ? "A new recovery code" : "A passkey that carries the key";
  const by = item.byName ? ` from “${item.byName}.”` : ".";
  return `${kind} was added to your notebook${when}${by}`;
}

/**
 * What a failed step says. `error` is whatever was thrown: an Offline (the
 * carrier's), a PasskeyStopped (`why`), an AccountRefusal (`word`, and
 * `is()`), an AccountStop (`why`), or anything else. Every sentence says
 * that nothing was lost where that is true.
 */
export function failureWords(error) {
  const name = error?.name;
  if (name === "Offline") return "The notebook service can’t be reached. Check your connection and try again. Nothing was changed.";
  if (name === "PasskeyStopped") {
    if (error.why === "canceled") return "The passkey prompt was closed, so nothing was changed.";
    if (error.why === "exists") return "Your browser or password manager already has a passkey for this account. Choose “Sign in with a passkey” instead.";
    if (error.why === "unsupported") return WORDS.noPasskeys;
    return "The passkey didn’t work, and nothing was changed. Try again.";
  }
  if (name === "AccountStop") {
    switch (error.why) {
      case "wrongCode":
        return "That code doesn’t open this notebook. Check it and try again.";
      case "noRecovery":
        return "This notebook has no recovery code. Use one of the other ways.";
      case "holderBroken":
        return "That way of opening your notebook didn’t pass this browser’s checks, so nothing was kept. Try one of the other ways.";
      case "approvalGone":
        return WORDS.joinGone;
      case "approvalForged":
        return WORDS.joinForged;
      case "holderNeeded":
        return "That would leave nothing that can open your notebook, so nothing was changed.";
      case "behind":
        return "Your notebook’s key was changed on another device. Wait for this browser to sync, and then try again.";
      default:
        return "This browser couldn’t do that safely, so nothing was changed.";
    }
  }
  if (name === "AccountRefusal") {
    const is = (word, about) => (typeof error.is === "function" ? error.is(word, about) : error.word === word);
    if (is("passkey_refused", "unknown")) return "That passkey doesn’t belong to an account here. If you’re new, choose “Create an account.”";
    if (is("passkey_refused")) return "The passkey wasn’t accepted, and nothing was changed. Try again.";
    if (is("not_allowed", "turnstile")) return "The check that you’re a person didn’t pass. Try again.";
    if (is("not_allowed", "last_way")) return WORDS.wayLast;
    if (is("not_allowed", "passkey_holds_key")) return WORDS.wayHolds;
    if (is("exists", "waiting")) return "A request is already waiting on this account.";
    if (is("already_set_up")) return "Your account already has a notebook, so this browser will join it instead.";
    if (is("sign_in")) return "Your sign-in ended. Sign in again, and then try once more.";
    if (is("wrong_proof") || is("old_key") || is("lists_changed")) return "Something about your notebook changed on another device just now. Try again.";
    if (is("gone")) return "That is no longer there. Nothing was changed.";
    if (is("slow_down") || is("too_many") || is("busy")) return "Too many tries in a short time. Wait a minute, and then try again.";
    if (is("token_refused")) return "That sign-in wasn’t accepted, so nothing was changed. Try again.";
    if (is("provider")) return "A service this step depends on couldn’t be reached. Try again in a moment.";
  }
  return "Something went wrong, and nothing was changed. Try again.";
}
