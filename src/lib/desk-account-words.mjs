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
// passkey can do under it, and "Create account" names the Terms of Use. A
// new sentence here is a new thing to show BVJ.
//
// THE SPARE KEY'S WORDS ARE CLAUDE'S TOO (step SK4). BVJ took them as written
// on 2026-12-14. Step SK5 wrote the pages' words (/privacy, /terms/, the help
// page) and changed one sentence here, setup's (setupSpare): pressing the
// button after reading it is the reader's consent to a notebook the service
// can open, so it says so in those words, and that no person does (Fable's
// research, question 10). Three names (BVJ, 2026-12-14): the people are "at
// the Liberating Scripture Collective," the organization; what keeps a spare
// key, and what can't open a notebook, is "LIT Bible," the site; and "LIT"
// alone is the translation. Three things hold the words: the option is
// "End-to-end encryption," described as "Only you can open your notes, not
// even LIT Bible" (BVJ, 2026-11-26, and "LIT Bible" on 2026-12-14); a
// sentence about who
// can open a notebook names its setting or is true at both (Fable's research,
// STUDY-DESK-LEGAL-RESEARCH.md, 16: under the default, never "we can't read
// it" or "only you," and never "encrypted" or "locked" without who holds a
// key); and the sentences the encryption spec gives are used as it gives
// them (what removing a device means, each notice).

/* ── Where accounts are open ────────────────────────────────────────────── */

/**
 * Accounts are open wherever a notebook service accepts the page (BVJ,
 * 2026-12-18, the private beta's decision 2, which took the reader's switch
 * out of Featherboa's branch). OPEN_HOSTS sign in to production: the
 * website, once Featherboa merges, and the beta address before that. Any
 * other address has no service that takes it, so accounts stay closed there
 * and the header offers no “Sign in.”
 *
 * A branch's preview shows the pages' look (BVJ, 2026-12-18): on an address
 * ending in PREVIEW_HOST (a branch's alias or one build's own address on
 * Cloudflare Pages), `?account=preview` opens them as a "look": drawn as if
 * the service had answered, with every way to sign in on, and every step
 * refused with WORDS.lookOnly. Nothing is sent to any service there; none
 * would take the address, and passkeys belong to litbible.net.
 *
 * A page served from this computer keeps the old switch, for development
 * only: `?account=preview` points it at the preview's service and
 * `?account=local` at `wrangler dev`, and `?account=off` closes accounts
 * again. The choice is kept under SWITCH_KEY on this computer's own pages
 * and a preview's ("preview" alone there); every other page removes the key,
 * which /privacy names as an older note. Layout.astro's pre-paint script and src/scripts/account-gate.js
 * repeat these values, since shared reader code never imports a desk module
 * statically; test/desk-account-page.test.js holds them together.
 */
export const OPEN_HOSTS = Object.freeze(["litbible.net", "beta2027.litbible.net"]);
export const LOCAL_HOSTS = Object.freeze(["localhost", "127.0.0.1", "[::1]"]);
export const SWITCH_KEY = "lit-desk-account";
export const SWITCH_PARAM = "account";
/** The switch's values on this computer's pages, and the service each one names (a key of SERVICES in desk-sync-link.mjs). */
export const SWITCH_VALUES = Object.freeze(["preview", "local"]);
/** The end of a branch preview's address on Cloudflare Pages; `litbible.pages.dev` itself is `main`'s, and stays closed. */
export const PREVIEW_HOST = ".litbible.pages.dev";

/**
 * The service a page at `href` signs in to, as a key of SERVICES in
 * desk-sync-link.mjs: "production" on OPEN_HOSTS, the stored switch's value
 * on this computer's pages, "look" on a preview whose switch is "preview"
 * (no service: the page's own stand-in, account/page.js), and null anywhere
 * else (accounts closed).
 */
export function pageService(href, stored = null) {
  let host = "";
  try {
    host = new URL(href).hostname;
  } catch {
    return null;
  }
  if (OPEN_HOSTS.includes(host)) return "production";
  if (LOCAL_HOSTS.includes(host) && SWITCH_VALUES.includes(stored)) return stored;
  if (host.endsWith(PREVIEW_HOST) && stored === "preview") return "look";
  return null;
}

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
// The browser's own brand, where it gives one (navigator.userAgentData.brands, Chromium browsers
// alone), before its user agent line: a brand that names one of these settles which it is.
const BRANDS = [
  ["Microsoft Edge", "Edge"],
  ["Opera", "Opera"],
  ["Google Chrome", "Chrome"],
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
 *
 * The browser is read from `brands` first (`navigator.userAgentData.brands`,
 * `[{ brand, version }]`) where one names a browser this knows, and from the
 * user agent line otherwise. In the try-out of 2026-12-17 an Edge joined as
 * "Chrome on Windows," its line read with no "Edg/" at that moment for a
 * reason nothing on the computer showed (no override, no extension, no
 * DevTools setting); its brand said "Microsoft Edge" throughout. The system
 * is still read from the line, which every browser has.
 *
 * @param {string} [userAgent]
 * @param {{ brand?: string }[]} [brands]
 */
export function deviceName(userAgent, brands) {
  const ua = String(userAgent ?? "");
  const named = Array.isArray(brands) ? BRANDS.find(([brand]) => brands.some((b) => b?.brand === brand))?.[1] : undefined;
  const browser = named ?? BROWSERS.find(([test]) => test.test(ua))?.[1];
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

const PROVIDER_NAMES = { apple: "Apple", google: "Google" };
/**
 * Where a sign-in with Apple or Google has just made an account, which has no
 * notebook yet: said on setup, and on a phone's basics, beside “I already
 * have an account” (`WORDS.madeNewYes`), so that a reader who has an account
 * doesn't set up a second one (BVJ, 2026-12-19). The service links nothing by
 * itself: it can't tell that two ways in are one person's.
 */
export const madeNewWords = (provider) =>
  `Signing in with ${PROVIDER_NAMES[provider] ?? "that"} made a new account. If you already have an account, you can delete this new one and sign in to yours instead.`;
/** The sign-in screen's note once that new account is deleted. */
export const madeNewGoneWords = (provider) => {
  const name = PROVIDER_NAMES[provider];
  const next = name ? ` To sign in with ${name} next time, choose “Add Sign in with ${name}” on your account’s page.` : "";
  return `The new account was deleted. Sign in to your account the way you did before.${next}`;
};

/** "November 24, 2026", in the reader's own language and time zone; "" for no date. */
export function dayWords(iso, locale) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric" }).format(date);
}

/* ── The sentences ──────────────────────────────────────────────────────── */

export const HELP_KEPT = "/study/help/#ways-to-keep";
export const HELP_COPIES = "/study/help/#copies";
/** The Terms of Use, named under "Create account" (step 4j). */
export const TERMS_HREF = "/terms/";
export const PRIVACY_HREF = "/privacy/";
export const ACCOUNT_PATH = "/account/";
export const CONNECT_PATH = "/account/connect/";

export const WORDS = Object.freeze({
  loading: "Loading your account…",
  working: "Working…",

  /* Signed out */
  signInTitle: "Sign in",
  signInLede:
    "An account keeps your Notebook in step across your devices. It is locked on your devices before it is sent, and LIT Bible keeps a spare key so that your notes are there when you sign in on a new device. Turn on end-to-end encryption, and only you can open your notes, not even LIT Bible.",
  /* One sentence directly above the sign-in buttons, wherever they show, with both pages as links
     (Fable's research, question 4: STUDY-DESK-LEGAL-RESEARCH.md; the same sentence in both apps). */
  agreeBefore: "By signing in or creating an account, you agree to our",
  agreeTerms: "Terms of Use",
  agreeMiddle: "and confirm that you are old enough to have an account. Our",
  agreePrivacy: "Privacy Policy",
  agreeAfter: "says what we keep.",
  /* To open the notebook again where the service asks for a sign-in no more than ten minutes old. */
  signInAgain: "To open your Notebook in this browser, sign in again.",
  signInPasskey: "Sign in with a passkey",
  // Labels drop the article after their verb (Featherboa's CT-05). This one,
  // "Show code for new device instead," and "Make new recovery code" kept
  // theirs until BVJ dropped them (2026-12-15; queue Q379); /privacy and the
  // help page quote this one, so they change with it. "Start a new Notebook"
  // keeps its article: it is a heading, not a label
  // (test/featherboa-labels.test.js). Not "Sign up" (BVJ, the same day):
  // beside "Sign in" the two differ by two letters, and "Sign up" is the
  // site's word for the email list.
  create: "Create account",
  /* Apple and Google: shown only once each has a client id (desk-account-providers.mjs) */
  signInApple: "Sign in with Apple",
  signInGoogle: "Sign in with Google",
  providerStale: "That sign-in didn’t finish, so nothing was changed. Try again.",
  providerCanceled: "The sign-in was closed before it finished. Nothing was changed.",
  /** Beside madeNewWords: deletes the account the sign-in just made, which holds nothing (BVJ, 2026-12-19). */
  madeNewYes: "I already have an account",
  /** The line above "Create account" (BVJ's idea, 2026-12-18), with no "yet": the page says an account isn't needed. */
  createLead: "Don’t have an account?",
  createNote:
    "Creating an account makes a passkey, which your browser or password manager keeps for you. There is no password, and we don’t ask for your name or email address.",
  /** createNote where Apple or Google is offered: either makes an account the first time, so "Create account" isn't a first step. */
  createNoteWays:
    "Signing in with Apple or Google makes an account the first time. “Create account” makes one with a passkey instead, which your browser or password manager keeps for you. There is no password, and we don’t ask for your name or email address.",
  noPasskeys: "This browser can’t use passkeys, so it can’t sign in here. Try a current version of Chrome, Edge, Safari, or Firefox.",
  /** A branch's preview, which shows the pages' look and signs in nowhere (pageService, "look"). */
  lookOnly: "This is a preview of how the page looks, so signing in doesn’t work here. Nothing was sent.",
  noAccountTitle: "You don’t need an account",
  noAccountBody:
    "Your Notebook works without one. It stays in this browser, and you keep it safe by backing it up to a file, which you can merge into the Notebook on any computer.",
  noAccountKept: "Where your Notebook is kept",
  noAccountCopies: "Backing up your Notebook",
  signedOutNow: "You’re signed out. Your Notebook is still in this browser.",
  deletedNow: "Your account was deleted. The Notebook in this browser is still here.",
  check: "One more step before your account is made: a quick check that you’re a person.",

  /* The account's basics */
  basicsTitle: "Your account",
  // Where the notebook can be opened, in Study's sentence for a phone or
  // tablet (SMALL_SCREEN_LINE in app-platform.mjs, repeated here since this
  // module imports nothing; SITE-FEATHERBOA.md, "Small screens"; SM-09).
  // test/featherboa-small-screens.test.js holds the two together.
  phoneHasNotebook:
    "Your account has a synced Notebook. Study is made for a computer. On a phone or tablet, the free LIT Bible app keeps your notes, highlights, and bookmarks.",
  phoneNoNotebook:
    "Your account has no Notebook yet. Study is made for a computer. On a phone or tablet, the free LIT Bible app keeps your notes, highlights, and bookmarks.",
  signOut: "Sign out",
  signOutBasics: "Signing out ends this sign-in. Nothing in your account changes.",
  signOutLinked: "Signing out stops syncing here and takes this browser off your Notebook’s devices. Your Notebook stays in this browser.",
  signOutDeviceOnly: "To sync here again, you’ll need your recovery code or approval from another of your devices.",
  signOutSpare: "To sync here again, just sign in. For the first seven days after that, a few changes to your account can’t be made from this browser.",
  signOutConfirm: "Sign out of this browser",
  /* Signing out takes the notebook off this browser once all of it is in the account (BVJ, 2026-12-18) */
  signOutRemoves:
    "Signing out stops syncing here, takes this browser off your devices, and removes your Notebook from this browser. It stays in your account: sign in again to bring it back.",
  signOutRemovesDevice:
    "Signing out stops syncing here, takes this browser off your devices, and removes your Notebook from this browser. It stays in your account, locked: to open it here again, you’ll need your recovery code or approval from another of your devices.",
  signOutNewDays: "For the first seven days after that, a few changes to your account can’t be made from this browser.",
  signOutUnsynced:
    "This browser hasn’t finished syncing. To sign out without losing anything, keep your Notebook in this browser, or back it up first.",
  signOutKeep: "Keep Notebook here and sign out",
  signOutBackUp: "Back up…",
  signedOutRemoved: "You’re signed out. Your Notebook is no longer in this browser. Sign in to bring it back.",
  signedOutKept: "You’re signed out. Your Notebook is still in this browser, and it no longer syncs.",
  cancel: "Cancel",

  /* Deleting */
  deleteTitle: "Delete your account",
  deleteSignIn: "Sign in to the account you want to delete. Nothing is deleted until you choose “Delete account…” and confirm.",
  deleteOpen: "Delete account…",
  deleteAtOnce:
    "This deletes your account and the synced copy of your Notebook now, for every device. It can’t be undone. The Notebook on each of your devices stays where it is.",
  deleteWaits:
    "This sign-in hasn’t opened your Notebook, so the request waits seven days. Every device that holds your Notebook shows the request, and any of them can cancel it. After seven days your account and the synced copy of your Notebook are deleted.",
  deleteWaitsNew:
    "You signed in on this device for the first time within the past seven days, so the request waits seven days. Every device that holds your Notebook shows the request, and any of them can cancel it. After seven days your account and the synced copy of your Notebook are deleted.",
  deleteNow: "Delete my account",
  deleteAsk: "Ask to delete my account",
  deleteMore: "What is deleted, and what stays",
  cancelRequest: "Cancel the request",
  canceled: "The request was canceled.",

  /* Setup. By default the reader is asked nothing: one button, and one quiet line about the option. */
  setupTitle: "Set up your synced Notebook",
  setupSpare:
    "Your Notebook is locked with a key before it leaves this browser. LIT Bible keeps a spare key, so that signing in to your account on a new device opens your Notebook there. That means our service can open your Notebook. No person at the Liberating Scripture Collective opens or reads it unless required by law.",
  setupGo: "Set up my Notebook",
  setupOption: "With end-to-end encryption, only you can open your notes, not even LIT Bible. You can turn it on at any time on this page, or set up with it now.",
  setupOptionGo: "Set up with end-to-end encryption",
  setupOptionBack: "Back",
  setupDone: "Your synced Notebook is set up.",
  /* Setup with the option on: draft 2's screen, as step 4j worded it. */
  setupOn: "With end-to-end encryption, only you can open your notes, not even LIT Bible.",
  setupLede: "Your Notebook is locked with a key before it leaves this browser. Choose where that key lives.",
  followTitle: "Follows my account",
  followBody:
    "Your passkey opens your Notebook as well as signing you in. Sign in with it on a new device, and your Notebook is there. Anyone who can use your passkey can open it too.",
  followOff: "This browser can’t set your passkey to open your Notebook, so this choice isn’t offered here.",
  deviceTitle: "This device only",
  deviceBody:
    "The key stays on the devices you add. A new device joins when one you already use approves it, or with your recovery code. Your passkey only signs you in.",
  setupNext: "Either way, you’ll get a recovery code next.",
  setupContinue: "Continue",
  setupLegend: "Where the key lives",
  followFailed: "Your passkey didn’t give this browser what it needs to open your Notebook. You can choose “This device only,” or try again.",

  /* The recovery code */
  codeTitle: "Your recovery code",
  codeLede:
    "This code opens your Notebook if you ever lose your devices or your passkey. Save it somewhere safe and private. We never see it, so we can’t send it to you later.",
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
  joinTitle: "Open your Notebook in this browser",
  joinOpening: "Opening your Notebook…",
  joinLede: "Your account already has a synced Notebook. This browser needs the Notebook’s key before it can open it.",
  joinPasskey: "Use my passkey",
  joinPasskeyNo: "That passkey can’t open your Notebook in this browser. Try one of the other ways.",
  joinApprove: "Approve from another device",
  joinApproveLede:
    "On a device that already has your Notebook, open your account (in the app: Settings, then Account), choose “Add a device,” and enter this code or scan it. The code works for 10 minutes.",
  joinWaiting: "Waiting for the other device…",
  joinTypeInstead: "Enter a code from the other device instead",
  joinTypeLabel: "The code the other device shows",
  joinRecovery: "Use my recovery code",
  joinRecoveryLabel: "Recovery code",
  joinOpen: "Open my Notebook",
  joinGone: "That code ran out. Start again for a new one.",
  joinForged: "That approval didn’t come from a device that saw your code, so nothing was accepted. Start again.",
  /* A browser that already holds a notebook of its own, about to be linked to an account (BVJ, 2026-12-18) */
  alreadyTitle: "Already in this browser",
  alreadyYes: "Yes, add them to my Notebook",
  alreadyNo: "No, sign out",
  alreadyNote: "If they aren’t yours, nothing is added to your account, and they stay in this browser.",
  alreadyLeft:
    "You’re signed out, and nothing was added to your account. To use your Notebook on a shared computer, sign in from your own browser or your own computer account.",
  joined: "This browser has joined your Notebook.",
  /* Starting a new notebook, for a reader with no way left to open the old one */
  joinCant: "I can’t do any of these",
  replaceTitle: "Start a new Notebook",
  replaceLede:
    "If you have lost every device and have no passkey or recovery code that opens your Notebook, no one can open it, and we can’t either. You can start a new Notebook in its place. The request waits seven days, and any device that can still open the old Notebook can cancel it. After that, come back to this page to set the new one up, and the Notebook in this browser goes into it.",
  replaceAsk: "Ask to start a new Notebook",
  replaceAsked: "Your request is recorded. Nothing changes for seven days.",
  startAgain: "Start again",
  tryAgain: "Try again",
  ok: "OK",

  /* Home */
  homeTitle: "Your account",
  syncTitle: "Sync",
  /* "End-to-end encryption," on and off, with where the key lives inside it */
  e2eTitle: "End-to-end encryption",
  e2eOff: "Off. LIT Bible keeps a spare key, so signing in to your account on a new device opens your Notebook there.",
  e2eOn: "On. Only you can open your notes, not even LIT Bible.",
  e2eTurnOn: "Turn on end-to-end encryption…",
  e2eOnAsk:
    "With end-to-end encryption, only you can open your notes, not even LIT Bible. LIT Bible’s spare key is removed, and your Notebook’s key is changed. You’ll see a recovery code once, and type two of its groups back: if you lose it and every device that has your Notebook, no one can open your synced notes. Choose where the key lives.",
  e2eOnYes: "Turn on end-to-end encryption",
  e2eNowOn: "End-to-end encryption is on, and your recovery code is saved.",
  e2eTurnOff: "Turn off end-to-end encryption…",
  e2eOffAsk:
    "LIT Bible will keep a spare key to your Notebook, so that signing in to your account on a new device opens it there. That means our service can open your Notebook. Your Notebook’s key doesn’t change, and whatever opens it now still does.",
  e2eOffYes: "Turn off end-to-end encryption",
  e2eNowOff: "Done. End-to-end encryption is off, and LIT Bible keeps a spare key.",
  e2eUpdate: "This page needs an update before it can do that. Reload it, and try again.",
  /* A passkey left carrying the key from a time the option was on */
  leftPasskey: "A passkey can still open your Notebook, from when end-to-end encryption was on.",
  leftPasskeyStop: "Stop my passkey from opening my Notebook…",
  leftPasskeyAsk: "Your passkey will stop opening your Notebook, and the key is changed. Your passkey still signs you in.",
  leftPasskeyYes: "Stop opening my Notebook",
  keyTitle: "Where your Notebook’s key lives",
  keyAccount: "Follows your account. Your passkey opens your Notebook. Sign in with it on a new device, and your Notebook is there.",
  keyDevice: "This device only. The key stays on your devices, and a new one joins by approval or with your recovery code.",
  keyToDevice: "Switch to this device only…",
  keyToDeviceAsk:
    "Your passkey will stop opening your Notebook, and the key is changed. Your passkey still signs you in. A new device will join by approval or with your recovery code.",
  keyToDeviceYes: "Switch to this device only",
  keyToAccount: "Let my passkey open my Notebook…",
  keyToAccountAsk: "Sign in with your passkey on a new device, and your Notebook will open there. You’ll be asked for your passkey now.",
  keyToAccountYes: "Use my passkey",
  keyChanged: "Done. Your Notebook’s key was changed.",
  keyNowAccount: "Done. Your passkey now opens your Notebook.",
  devicesTitle: "Devices",
  thisComputer: "This browser",
  rename: "Rename",
  renameLabel: "This browser’s name",
  save: "Save",
  remove: "Remove",
  removeYes: "Remove device",
  unknownDevice: "A device this browser can’t read. It is removed the next time the key changes.",
  addDevice: "Adding a device",
  addDeviceSpare: "To add a device, sign in to your account on it. Your Notebook opens there.",
  addDeviceCode: "The new device shows a code",
  addDeviceLede: "On the new device, sign in and choose to join by approval. Then enter the code it shows.",
  addDeviceLabel: "The code the new device shows",
  addDeviceFind: "Continue",
  addDeviceYes: "Add device",
  addDeviceDone: "Added. It can take a moment to show on the new device.",
  addDeviceNone: "No device is waiting with that code. Check the code, and that it hasn’t run out.",
  /* Audit 9, SEC9-1 (BVJ, 2026-11-26): a link's code is never filled in here, and the question says what to approve */
  addDeviceLink: "This browser already has your Notebook, so a code from a link isn’t filled in. Type the code the new device is showing.",
  addDeviceHolding: "Approve only a device you’re holding that is showing this code now.",
  addDeviceHoldingShown: "Approve only a device you’re holding, where you just entered or scanned this code.",
  showCode: "Show code for new device instead",
  showCodeLede: "On the new device, sign in, choose to join by approval, and enter this code or scan it. The code works for 10 minutes.",
  /* The record of hand-overs, listed under the devices */
  handedTitle: "Sign-ins that opened your Notebook",
  handedLede: "Each time in the last 90 days that a device signed in to your account and was given your Notebook’s key.",
  handedGone: "A device that is no longer on your list",
  /* For a device the reader no longer trusts, beside the question that removes it (the default) */
  removeOffer: "For a device you no longer trust, you can also turn on end-to-end encryption. After that, signing in alone opens nothing.",
  /* After a notice of a sign-in that opened the notebook: where to act on it */
  handedWhere: "If that wasn’t you, remove any device you don’t know under “Devices,” and turn on end-to-end encryption.",
  handedWhereAway: "If that wasn’t you, choose “Review” to remove any device you don’t know and turn on end-to-end encryption.",
  recoveryTitle: "Recovery code",
  recoveryHave: "You have a recovery code. If you’ve lost it, or someone else may have seen it, make a new one. The old code stops working.",
  recoveryNone: "Your Notebook has no recovery code. Make one, so that you can open your Notebook if you lose your devices.",
  recoveryLeft: "You have a recovery code, from when end-to-end encryption was on. It still opens your Notebook. If you’ve lost it, or someone else may have seen it, make a new one. The old code stops working.",
  recoveryNew: "Make new recovery code",
  recoveryNewYes: "Make new code",
  recoveryFirst: "Make recovery code",
  recoveryNewAsk: "The old code stops working, and your Notebook’s key is changed. You’ll see the new code once, and type two of its groups back.",
  waysTitle: "Ways to sign in",
  wayCarries: "opens your Notebook",
  wayAdd: "Add passkey",
  wayAddApple: "Add Sign in with Apple",
  wayAddGoogle: "Add Sign in with Google",
  wayAdded: "Added.",
  wayRemoved: "Removed.",
  wayLast: "This is your only way to sign in, so it can’t be removed.",
  wayHolds: "This passkey opens your Notebook. Switch to “This device only” first, and then remove it.",
  // The home's last two sections, apart (BVJ, 2026-12-19): signing out, and deleting under WORDS.deleteTitle.
  signOutTitle: "Sign out",

  /* A stop only the reader can settle */
  stopSignIn: "Sign in again",
  stopJoin: "Join again",
  stopJoinNew: "Join the new Notebook",
  stopLeave: "Stop syncing in this browser",
  stopLeaveNote: "Syncing stops here. Your Notebook stays in this browser.",
});

/** "Type groups 2 and 5." */
export const codeGroupLabel = (group) => `Group ${group}`;

/**
 * The sign-out box's sentence (AC9-3; BVJ, 2026-11-26). Where the notebook's
 * key does not follow the account (`where` is "device", from whereKeyLives),
 * no passkey can open it again here, so the box says what coming back takes.
 * Under the default (`where` is "spare") coming back takes a sign-in alone,
 * and the browser is new to the notebook for seven days after it (step SK4).
 * @param {"account" | "device" | "spare" | null} [where]
 */
export const signOutAsk = (where) =>
  where === "device" ? `${WORDS.signOutLinked} ${WORDS.signOutDeviceOnly}` : where === "spare" ? `${WORDS.signOutLinked} ${WORDS.signOutSpare}` : WORDS.signOutLinked;

/**
 * The sign-out question where signing out takes the notebook off this
 * browser, all of it being in the account (BVJ, 2026-12-18): what coming
 * back takes, by where the key lives, as `signOutAsk` says it.
 * @param {"account" | "device" | "spare" | null} [where]
 */
export const signOutRemovesAsk = (where) =>
  where === "device" ? WORDS.signOutRemovesDevice : where === "spare" ? `${WORDS.signOutRemoves} ${WORDS.signOutNewDays}` : WORDS.signOutRemoves;

/** The sign-out question where changes made here haven't reached the account: `count` of them, or an unknown number (0). */
export const signOutUnsentAsk = (count) =>
  count > 0
    ? `${count === 1 ? "1 change" : `${count} changes`} made here ${count === 1 ? "hasn’t" : "haven’t"} reached your account yet. To sign out without losing ${count === 1 ? "it" : "them"}, keep your notebook in this browser, or back it up first.`
    : WORDS.signOutUnsynced;

/** What a browser holds that makes it ask before linking, by kind, in the order a reader thinks of them. */
const HELD = [
  ["note", "note", "notes"],
  ["highlight", "highlight", "highlights"],
  ["bookmark", "bookmark", "bookmarks"],
  ["savedPassage", "saved passage", "saved passages"],
  ["footnotePin", "saved footnote", "saved footnotes"],
  ["sheet", "sheet", "sheets"],
  ["collection", "collection", "collections"],
];

/** The kinds of record that make a browser ask before it is linked (a label or a mark rule alone doesn't). */
export const HELD_KINDS = Object.freeze(HELD.map(([kind]) => kind));

/**
 * The question before a browser that already holds a notebook of its own is
 * linked (BVJ, 2026-12-18): "This browser already has 12 notes, 5
 * highlights, and 2 bookmarks. Are they yours?" `counts` is a count by
 * kind, with at least one of `HELD_KINDS` above 0; other kinds aren't named.
 * @param {Record<string, number>} counts
 */
export function alreadyAsk(counts) {
  const held = HELD.filter(([kind]) => (counts[kind] ?? 0) > 0);
  const parts = held.map(([kind, one, many]) => `${counts[kind]} ${counts[kind] === 1 ? one : many}`);
  const list = parts.length < 3 ? parts.join(" and ") : `${parts.slice(0, -1).join(", ")}, and ${parts.at(-1)}`;
  const single = held.length === 1 && counts[held[0][0]] === 1;
  return `This browser already has ${list}. ${single ? "Is it yours?" : "Are they yours?"}`;
}


/**
 * The step each place offers, said twice in newSessionWords: when it can be
 * done here, and that it can be done now elsewhere. A refusal names no step
 * (`failureWords`), and says "do this."
 */
const NEW_SESSION_STEPS = Object.freeze({
  ways: ["add or remove ways to sign in", "add or remove them now"],
  e2e: ["turn on end-to-end encryption", "do it now"],
  device: ["approve a new device", "approve it now"],
  recovery: ["make a new recovery code", "make one now"],
});
const NEW_SESSION_ANY = ["do this", "do it now"];

/**
 * What a session that is new to the notebook is told in place of a step it
 * can't take yet (the spec's "A session new to the notebook"). `until` is the
 * time it stops being new, and `step` a key of NEW_SESSION_STEPS. The words
 * are BVJ's (2026-12-19, from the private beta's first try), written for
 * adding a way to sign in and asked for in every place, so the other steps
 * take the same sentence with their own words. The ways' step says "add or
 * remove" since 2026-12-20 (BVJ, ask 59): removing one waits too.
 */
export function newSessionWords(until, locale, step) {
  const day = dayWords(until, locale);
  const [later, now] = NEW_SESSION_STEPS[step] ?? NEW_SESSION_ANY;
  return `You signed in on this device for the first time within the past seven days. To protect your Notebook, you can ${later} ${day ? `after ${day}` : "once those seven days have passed"}, or you can ${now} on a device you used to sign in more than seven days ago.`;
}

/** What Rename says once the name is kept (AC9-2): the name as it was cleaned and saved. */
export const renamedWords = (name) => `Renamed to “${name}.”`;

/**
 * “Remove “Chrome on Windows” from your notebook? …” Under the default
 * (`spare`) it is the spec's own sentence ("What removing a device means,
 * under each choice"): the device is locked out only for as long as no one
 * signs in to the account on it.
 */
export const removeAsk = (name, { spare = false } = {}) =>
  spare
    ? `Remove “${name ?? "this device"}”? It will be signed out, and it won’t be able to open your Notebook again unless someone signs in to your account on it. If it’s lost or stolen, remove it from your Apple or Google account too, or from the password manager that keeps your passkey. Anything already on it stays there.`
    : `Remove “${name ?? "this device"}” from your Notebook? It stops syncing there, and your Notebook’s key is changed so that it can’t open anything new. The Notebook already on that device stays on it.`;

/** “Add “Pixel 9” (Android) to your notebook?” */
export const addAsk = (model, platform) => `Add “${model || "a new device"}” (${platformWords(platform)}) to your Notebook?`;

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
  const what = waiting.what === "delete" ? "delete your account" : "replace your account’s Notebook";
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
  // A device that signed in and was handed the key (the default): the spec's sentence, "The record of hand-overs."
  const opened = (name) => `${name} opened your Notebook${when}${SIGNED_IN_WITH[item.through] ? `, signed in with ${SIGNED_IN_WITH[item.through]}.` : " by signing in."}`;
  if (item.what === "handed") return opened(item.name ? `“${item.name}”` : WORDS.handedGone);
  if (item.what === "device") {
    const name = item.name ? `“${item.name}”` : "A device";
    if (item.how === "service") return opened(name);
    // Each ending carries its own period: one that closes on a quoted name puts the period inside the quote.
    const approved = own && item.by === own ? ", approved from this browser." : item.byName ? `, approved from “${item.byName}.”` : ", approved from another device.";
    const how = item.how === "approval" ? approved : item.how === "recovery" ? ", with your recovery code." : item.how === "passkey" ? ", with your passkey." : ".";
    return `${name} joined your Notebook${when}${how}`;
  }
  // "End-to-end encryption" turned on, or off (a spare key added): the spec's two sentences.
  const from = item.byName ? ` from “${item.byName}”` : "";
  if (item.what === "setting") return `End-to-end encryption was turned on for your Notebook${from}${when}.`;
  if (item.kind === "service") return `End-to-end encryption was turned off for your Notebook${from}${when}. LIT Bible now keeps a spare key.`;
  // A passkey's kind names the Notebook already, so its sentence doesn't say "to your Notebook" again.
  const kind = item.kind === "recovery" ? "A new recovery code was added to your Notebook" : "A passkey that opens your Notebook was added";
  const by = item.byName ? ` from “${item.byName}.”` : ".";
  return `${kind}${when}${by}`;
}

/** True for a notice of a sign-in that opened the notebook: the kind that is followed by where to act on it. */
export const isSignInNews = (item) => item?.what === "handed" || (item?.what === "device" && item.how === "service");

/** A line of the record of hand-overs, under its device's name: "Website, December 13, 2026, signed in with Google". */
export function handedLine({ platform, when, through }, locale) {
  const parts = [platformWords(platform)];
  const day = dayWords(when, locale);
  if (day) parts.push(day);
  parts.push(SIGNED_IN_WITH[through] ? `signed in with ${SIGNED_IN_WITH[through]}` : "signed in");
  return parts.join(", ");
}

/**
 * What a failed step says. `error` is whatever was thrown: an Offline (the
 * carrier's), a PasskeyStopped (`why`), an AccountRefusal (`word`, and
 * `is()`), an AccountStop (`why`), or anything else. Every sentence says
 * that nothing was lost where that is true.
 */
export function failureWords(error) {
  const name = error?.name;
  if (name === "Offline") return "The Notebook service can’t be reached. Check your connection and try again. Nothing was changed.";
  if (name === "PasskeyStopped") {
    if (error.why === "canceled") return "The passkey prompt was closed, so nothing was changed.";
    if (error.why === "exists") return "Your browser or password manager already has a passkey for this account. Choose “Sign in with a passkey” instead.";
    if (error.why === "unsupported") return WORDS.noPasskeys;
    return "The passkey didn’t work, and nothing was changed. Try again.";
  }
  if (name === "AccountStop") {
    switch (error.why) {
      case "wrongCode":
        return "That code doesn’t open this Notebook. Check it and try again.";
      case "noRecovery":
        return "This Notebook has no recovery code. Use one of the other ways.";
      case "holderBroken":
        return "That way of opening your Notebook didn’t pass this browser’s checks, so nothing was kept. Try one of the other ways.";
      case "approvalGone":
        return WORDS.joinGone;
      case "approvalForged":
        return WORDS.joinForged;
      case "holderNeeded":
        return "That would leave nothing that can open your Notebook, so nothing was changed.";
      case "behind":
        return "Your Notebook’s key was changed on another device. Wait for this browser to sync, and then try again.";
      case "handOverBroken":
        return "What the service sent to open your Notebook didn’t pass this browser’s checks, so nothing was kept. Try again, or use one of the other ways.";
      case "serviceKey":
      case "noSpareKey":
        return "LIT Bible can’t keep a spare key for your Notebook just now, so nothing was changed. Try again later.";
      case "unknownKind":
        return WORDS.e2eUpdate;
      default:
        return "This browser couldn’t do that safely, so nothing was changed.";
    }
  }
  if (name === "AccountRefusal") {
    const is = (word, about) => (typeof error.is === "function" ? error.is(word, about) : error.word === word);
    if (is("not_allowed", "look_only")) return WORDS.lookOnly;
    if (is("passkey_refused", "unknown")) return "That passkey doesn’t belong to an account here. If you’re new, choose “Create account.”";
    if (is("passkey_refused")) return "The passkey wasn’t accepted, and nothing was changed. Try again.";
    if (is("not_allowed", "turnstile")) return "The check that you’re a person didn’t pass. Try again.";
    if (is("not_allowed", "last_way")) return WORDS.wayLast;
    if (is("not_allowed", "new_session")) return newSessionWords(error.detail?.until);
    if (is("not_allowed", "fresh_sign_in") || is("not_allowed", "one_device") || is("not_allowed", "already_open")) return WORDS.signInAgain;
    if (is("not_allowed", "service_key") || is("not_allowed", "service_holder")) return "The spare key couldn’t be made just now, and nothing was changed. Try again.";
    if (is("exists", "service")) return "Your Notebook already has a spare key, so nothing was changed.";
    if (is("not_allowed", "passkey_holds_key")) return WORDS.wayHolds;
    if (is("exists", "waiting")) return "A request is already waiting on this account.";
    if (is("already_set_up")) return "Your account already has a Notebook, so this browser will join it instead.";
    if (is("sign_in")) return "Your sign-in ended. Sign in again, and then try once more.";
    if (is("wrong_proof") || is("old_key") || is("lists_changed")) return "Something about your Notebook changed on another device just now. Try again.";
    if (is("gone")) return "That is no longer there. Nothing was changed.";
    if (is("slow_down") || is("too_many") || is("busy")) return "Too many tries in a short time. Wait a minute, and then try again.";
    // The account is suspended (the service's notice): the account page shows the notice that says why.
    if (is("suspended")) return "Your account is suspended, so this can’t be done. The notice on your account page says why. Nothing was changed.";
    if (is("token_refused")) return "That sign-in wasn’t accepted, so nothing was changed. Try again.";
    if (is("provider")) return "A service this step depends on couldn’t be reached. Try again in a moment.";
  }
  return "Something went wrong, and nothing was changed. Try again.";
}
