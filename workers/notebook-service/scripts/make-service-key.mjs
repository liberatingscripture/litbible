// Makes a service key (STUDY-DESK-ENCRYPTION.md, "The service's holder": the
// key pair behind the spare key) and sets its private half as the Worker
// secret SERVICE_KEY_<sk>, WITHOUT SHOWING IT TO ANYONE. BVJ runs this at a
// terminal; an assistant never does (README, "The service key").
//
//   node scripts/make-service-key.mjs --env preview --sk 1
//   node scripts/make-service-key.mjs --env preview --sk 1 --offline-copy "E:\service-key-1.txt"
//   node scripts/make-service-key.mjs --dry-run
//
// What it does, in order:
//   1. Checks that Wrangler is signed in, and that no secret of that name is
//      set already. A key that exists is never written over: every holder
//      sealed to it would be dead. A new key takes the next `sk`.
//   2. Makes a P-256 key pair with Node's own generator and checks it.
//   3. With --offline-copy <file>: writes the one offline copy there, first,
//      so a secret that is set always has the copy that was asked for.
//   4. Hands the private half to `wrangler secret put` on its standard input.
//      It is never an argument, never in the environment, and never printed.
//   5. Checks, by name, that the secret is set.
//   6. Prints the key's id and its PUBLIC half, for wrangler.jsonc.
//
// The private half exists in this process's memory, in Wrangler's, and at
// Cloudflare, and nowhere else, unless an offline copy was asked for. A
// Worker secret can't be read back, so there is no second chance to copy it.
//
// --dry-run makes and checks a key pair, prints its public half, drops the
// private half, and calls nothing. It is how this script is tried.

import { spawn } from "node:child_process";
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify } from "node:crypto";
import { existsSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACKAGE = path.resolve(HERE, "..");
const REPO = path.resolve(PACKAGE, "../..");
const WRANGLER = path.join(PACKAGE, "node_modules", "wrangler", "bin", "wrangler.js");

/** The secret's name for key `sk`, as the spec gives it. */
export const secretName = (sk) => `SERVICE_KEY_${sk}`;
/** The variable that holds key `sk`'s public half. */
export const publicName = (sk) => `SERVICE_KEY_PUBLIC_${sk}`;

const fromB64 = (text) => Buffer.from(text, "base64url");
const toB64 = (bytes) => Buffer.from(bytes).toString("base64url");
/** A big-endian number in exactly `n` bytes. */
const padded = (bytes, n) => Buffer.concat([Buffer.alloc(Math.max(0, n - bytes.length)), bytes]);

const P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffffn;
const B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn;
const N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;
const big = (bytes) => BigInt("0x" + (Buffer.from(bytes).toString("hex") || "0"));

/** True for the 65-byte uncompressed form of a point on P-256, checked by hand as the service checks one. */
export function isPoint(bytes) {
  if (bytes.length !== 65 || bytes[0] !== 4) return false;
  const x = big(bytes.subarray(1, 33));
  const y = big(bytes.subarray(33));
  if (x >= P || y >= P) return false;
  return (y * y) % P === (((x * x) % P) * x + (P - 3n) * x + B) % P;
}

/**
 * A new key pair: { d, public }, the private scalar (32 bytes) and the
 * public point (65 bytes), each as base64url text. Checked before it is
 * returned: the scalar is in range, the point is on the curve, and a
 * signature made with the one verifies under the other.
 */
export function makeKeyPair() {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = privateKey.export({ format: "jwk" });
  const d = padded(fromB64(jwk.d), 32);
  const point = Buffer.concat([Buffer.of(4), padded(fromB64(jwk.x), 32), padded(fromB64(jwk.y), 32)]);
  const scalar = big(d);
  if (d.length !== 32 || scalar < 1n || scalar >= N) throw new Error("the generator gave a scalar out of range");
  if (!isPoint(point)) throw new Error("the generator gave a point off the curve");
  // The pair is read back from the very text that will be stored, so what is checked is what is kept.
  const pair = { d: toB64(d), public: toB64(point) };
  const again = fromB64(pair.public);
  const shape = { kty: "EC", crv: "P-256", x: toB64(again.subarray(1, 33)), y: toB64(again.subarray(33)) };
  const message = Buffer.from("lit-notebook service key");
  const signature = sign("sha256", message, createPrivateKey({ format: "jwk", key: { ...shape, d: pair.d } }));
  if (!verify("sha256", message, createPublicKey({ format: "jwk", key: shape }), signature)) {
    throw new Error("the private half doesn't match the public half");
  }
  if (pair.d.length !== 43 || pair.public.length !== 87) throw new Error("a key of the wrong length");
  return pair;
}

/**
 * Runs a command. `input`, when given, is written to its standard input and
 * nothing else is: no argument and no environment variable carries it.
 * `capture` collects what it prints instead of showing it. Resolves with
 * { code, out }.
 */
export function run(command, args, { input, capture = false, cwd = PACKAGE } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: [input === undefined ? "ignore" : "pipe", capture ? "pipe" : "inherit", "inherit"],
      windowsHide: true,
    });
    let out = "";
    if (capture) child.stdout.on("data", (chunk) => (out += chunk));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, out }));
    if (input !== undefined) {
      child.stdin.on("error", reject);
      child.stdin.end(input);
    }
  });
}

const wrangler = (args, options) => run(process.execPath, [WRANGLER, ...args], options);

/** The names of the environment's secrets. Names only: Cloudflare never gives a value back. */
async function secretNames(env) {
  const { code, out } = await wrangler(["secret", "list", "--env", env, "--format", "json"], { capture: true });
  if (code !== 0) throw new Error("`wrangler secret list` failed. Is Wrangler signed in? Run: npx wrangler login");
  try {
    return JSON.parse(out).map((secret) => String(secret.name));
  } catch {
    // An older or newer Wrangler may print something else; a name is still a name.
    return [...out.matchAll(/"name"\s*:\s*"([^"]+)"/g)].map((match) => match[1]);
  }
}

/** The text of the one offline copy. */
function copyText({ env, sk, pair, made }) {
  return [
    "LIT notebook service: the offline copy of a service key (the spare key's secret).",
    "",
    "KEEP THIS OFFLINE. It belongs in the sealed instructions and nowhere else",
    '(DISASTER-RECOVERY.md, "If the owner can\'t act"). Whoever holds it, together',
    "with a copy of the service's database, can open the synced notebook of every",
    "reader who keeps the default. Print it or move it, then delete this file.",
    "",
    `Environment:   ${env}`,
    `Secret's name: ${secretName(sk)}`,
    `Key id (sk):   ${sk}`,
    `Made:          ${made}`,
    `Public half:   ${pair.public}`,
    `               (in wrangler.jsonc as ${publicName(sk)})`,
    `Private half:  ${pair.d}`,
    "",
    "To set it again, from workers/notebook-service/:",
    `  npx wrangler secret put ${secretName(sk)} --env ${env}`,
    "and type or paste the private half at Wrangler's prompt.",
    "",
  ].join("\n");
}

/** Refuses a place for the offline copy that could end up in a commit, or that would write over something. */
export function checkCopyPath(file) {
  if (!path.isAbsolute(file)) throw new Error("--offline-copy takes a full path, such as E:\\service-key-1.txt");
  const inside = path.relative(REPO, file);
  if (!inside.startsWith("..") && !path.isAbsolute(inside)) {
    throw new Error("--offline-copy can't be inside this repository. Choose a place outside it, such as a USB drive.");
  }
  if (existsSync(file)) throw new Error(`${file} already exists. Nothing is written over; choose another name.`);
  const folder = path.dirname(file);
  if (!existsSync(folder) || !statSync(folder).isDirectory()) throw new Error(`${folder} is not a folder that exists.`);
  return file;
}

function parseArgs(argv) {
  const args = { env: undefined, sk: undefined, copy: undefined, dryRun: false, production: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") args.dryRun = true;
    else if (arg === "--yes-production") args.production = true;
    else if (arg === "--env") args.env = argv[++i];
    else if (arg === "--sk") args.sk = argv[++i];
    else if (arg === "--offline-copy") args.copy = argv[++i];
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return args;
}

const say = (line = "") => process.stdout.write(line + "\n");

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.dryRun) {
    const pair = makeKeyPair();
    say("A dry run: a key pair was made and checked, and its private half is already gone.");
    say("Nothing was sent anywhere, and this public half belongs to no key that is kept:");
    say(`  ${pair.public}`);
    return;
  }

  if (args.env !== "preview" && args.env !== "production") throw new Error("Give --env preview (or --env production).");
  if (args.env === "production" && !args.production) {
    throw new Error("Production's key is made when BVJ deploys production (README, \"Production\"). Add --yes-production to go on.");
  }
  if (!/^[1-9][0-9]{0,8}$/.test(args.sk ?? "")) throw new Error("Give --sk and the key's id, a whole number: 1 for the first key.");
  const sk = Number(args.sk);
  const name = secretName(sk);
  const copy = args.copy === undefined ? null : checkCopyPath(path.resolve(args.copy));
  if (!existsSync(WRANGLER)) throw new Error("Wrangler isn't installed here. Run `npm ci` in workers/notebook-service first.");

  say(`Checking the ${args.env} environment's secrets, by name...`);
  if ((await secretNames(args.env)).includes(name)) {
    throw new Error(
      `${name} is already set on ${args.env}. A key that exists is never written over: every spare key sealed to it would stop working. A new key takes the next id (--sk ${sk + 1}).`,
    );
  }

  const made = new Date().toISOString();
  let pair = makeKeyPair();
  if (copy) {
    // Written first, and only where no file was: a secret that is set always has the copy that was asked for.
    writeFileSync(copy, copyText({ env: args.env, sk, pair, made }), { flag: "wx" });
  }

  say(`Handing the private half to Wrangler (it is not shown, here or there)...`);
  let failed = null;
  try {
    const { code } = await wrangler(["secret", "put", name, "--env", args.env], { input: pair.d });
    if (code !== 0) failed = "`wrangler secret put` failed.";
    else if (!(await secretNames(args.env)).includes(name)) failed = `Wrangler said yes, but ${name} isn't among the secrets' names.`;
  } catch (error) {
    failed = String(error?.message ?? error);
  }
  const publicHalf = pair.public;
  pair = null;

  if (failed) {
    if (copy) {
      try {
        unlinkSync(copy);
        say(`The offline copy at ${copy} was deleted, since its key was never set.`);
      } catch {
        say(`DELETE ${copy} YOURSELF: its key was never set, and the file could not be removed.`);
      }
    }
    throw new Error(`${failed} No key was set. Nothing needs undoing; run this again.`);
  }

  say();
  say(`Done. ${name} is set on ${args.env}, checked by name.`);
  say();
  say(`Key id (sk): ${sk}`);
  say(`Public half: ${publicHalf}`);
  say();
  say(`For wrangler.jsonc, in env.${args.env}.vars (the public half is not a secret):`);
  say(`  "SERVICE_KEY_CURRENT": "${sk}",`);
  say(`  "${publicName(sk)}": "${publicHalf}"`);
  if (copy) {
    say();
    say(`The offline copy is at ${copy}`);
    say("Print it or move it into the sealed instructions, then delete the file. Show it to no assistant.");
  } else {
    say();
    say("No offline copy was made, and none can be made now: a Worker secret can't be read back.");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(`\n${error?.message ?? error}\n`);
    process.exit(1);
  });
}
