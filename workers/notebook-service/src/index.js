// The LIT notebook service: a Cloudflare Worker with D1 that holds each
// signed-in reader's Study Desk notebook, sealed. The website and both apps
// sync through it.
//
// WHAT IT CAN OPEN. With "End-to-end encryption" on, nothing. Under the
// default (step SK3) a notebook has a spare key, which the service's code
// can open, in three places and no other: to check it as it is written or
// kept at a change of key, to hand the keyring to a session signed in to
// that account, and to seal its record again for a new service key
// (src/spare.js). No person uses one, and no request returns a reader's key
// except, sealed, to that account's own session.
//
// Its specification is STUDY-DESK-ENCRYPTION.md, "The service's interface":
// every request here, and every check it makes, is a row of that section's
// tables. This file routes; each group of requests has a file of its own.
//
// WHAT IT CAN SAY TO A READER. An account keeps no name and no email
// address, so the one way to tell a reader something is a notice on their
// devices (src/notices.js). No request writes one, and none suspends an
// account: BVJ does, with scripts/notice.mjs at their own terminal.
//
// WHAT NEVER REACHES A LOG: a request's body, a key proof, a session token,
// an id, an account, a notice's words, or anything a spare key opened. One line is logged for
// each request: the route as it is written below (never the address that was
// asked for), the status, the refusal's word, and how long it took.

import { Refusal, answer, now, refusalAnswer } from "./http.js";
import { getAccount, postNoticesShown, postNotebook, postProof } from "./account.js";
import { deleteDevice, getDevices, getHolders, getKeyring, postDevices, postHolders, putDevice } from "./devices.js";
import { postKeyringService } from "./handover.js";
import { postNotebookKey } from "./key.js";
import { getRows, postRows } from "./rows.js";
import { getApproval, postAccept, postApprovals, postGrant } from "./approvals.js";
import { previewOn, previewPasskey, previewSession } from "./preview.js";
import { deleteSession } from "./session.js";
import { appleOn, googleOn } from "./providers.js";
import { passkeysOn } from "./passkey-form.js";
import {
  getSignIn,
  postAppleSignIn,
  postChallenge,
  postGoogleSignIn,
  postNewPasskey,
  postNewPasskeyOptions,
  postPasskeyOptions,
  postPasskeySignIn,
} from "./signin.js";
import { deleteWay, postWayApple, postWayGoogle, postWayPasskey, postWayPasskeyOptions } from "./ways.js";
import { deleteAccount, deleteWaiting, postReplace } from "./waiting.js";
import { RETRY_SECONDS, limit } from "./limits.js";
import { scheduled } from "./scheduled.js";

/** The interface's version: the `/1` of the spec's labels. */
const INTERFACE = 1;

const ROUTES = [
  ["GET", "/", root],
  ["GET", "/sign-in", getSignIn],
  ["DELETE", "/session", deleteSession],
  ["DELETE", "/ways/:id", deleteWay],
  ["GET", "/account", getAccount],
  ["DELETE", "/account", deleteAccount],
  ["DELETE", "/waiting", deleteWaiting],
  // The ids travel in the body: this path names no notice, so no log line can.
  ["POST", "/notices/shown", postNoticesShown],
  ["POST", "/session/proof", postProof],
  ["POST", "/notebook", postNotebook],
  ["POST", "/notebook/key", postNotebookKey],
  ["POST", "/notebook/replace", postReplace],
  ["GET", "/holders", getHolders],
  ["POST", "/holders", postHolders],
  ["GET", "/keyring", getKeyring],
  ["POST", "/keyring/service", postKeyringService],
  ["GET", "/devices", getDevices],
  ["POST", "/devices", postDevices],
  ["PUT", "/devices/:id", putDevice],
  ["DELETE", "/devices/:id", deleteDevice],
  ["GET", "/rows", getRows],
  ["POST", "/rows", postRows],
  ["POST", "/approvals", postApprovals],
  ["GET", "/approvals/:id", getApproval],
  ["POST", "/approvals/:id/grant", postGrant],
  ["POST", "/approvals/:id/accept", postAccept],
];

/** Routed only where previewOn(env) holds. See src/preview.js. */
const PREVIEW_ROUTES = [
  ["POST", "/preview/session", previewSession],
  ["POST", "/preview/passkeys", previewPasskey],
];

// Sign-in, one way at a time. Each group is routed only where the deployment
// configures that way (src/passkey-form.js, src/providers.js); where it
// doesn't, its paths answer "not_found" as a path never written does.
// GET /sign-in says which are on.
const PASSKEY_ROUTES = [
  ["POST", "/sign-in/passkey/options", postPasskeyOptions],
  ["POST", "/sign-in/passkey", postPasskeySignIn],
  ["POST", "/sign-in/new-passkey/options", postNewPasskeyOptions],
  ["POST", "/sign-in/new-passkey", postNewPasskey],
  ["POST", "/ways/passkey/options", postWayPasskeyOptions],
  ["POST", "/ways/passkey", postWayPasskey],
];
const APPLE_ROUTES = [
  ["POST", "/sign-in/apple", postAppleSignIn],
  ["POST", "/ways/apple", postWayApple],
];
const GOOGLE_ROUTES = [
  ["POST", "/sign-in/google", postGoogleSignIn],
  ["POST", "/ways/google", postWayGoogle],
];
/** Apple and Google both answer a challenge, so it is routed where either is on. */
const CHALLENGE_ROUTES = [["POST", "/sign-in/challenge", postChallenge]];

/** Every route this deployment answers. */
function routesFor(env) {
  const apple = appleOn(env);
  const google = googleOn(env);
  return [
    ...ROUTES,
    ...(previewOn(env) ? PREVIEW_ROUTES : []),
    ...(passkeysOn(env) ? PASSKEY_ROUTES : []),
    ...(apple || google ? CHALLENGE_ROUTES : []),
    ...(apple ? APPLE_ROUTES : []),
    ...(google ? GOOGLE_ROUTES : []),
  ];
}

function root({ env }) {
  return answer({ service: "lit-notebook", interface: INTERFACE, preview: previewOn(env) });
}

/** The route for a request, with the values of its `:name` segments, or null. */
function match(routes, method, path) {
  const asked = path.split("/");
  for (const [routeMethod, pattern, handler] of routes) {
    if (routeMethod !== method) continue;
    const parts = pattern.split("/");
    if (parts.length !== asked.length) continue;
    const params = {};
    const fits = parts.every((part, i) => {
      if (!part.startsWith(":")) return part === asked[i];
      params[part.slice(1)] = asked[i];
      return asked[i] !== "";
    });
    if (fits) return { name: `${routeMethod} ${pattern}`, handler, params };
  }
  return null;
}

/**
 * Cross-origin answers for the website's connector, which calls from the
 * site's own origin. Only the origins the environment names are answered, and
 * never with credentials: a session travels in the Authorization header, not
 * in a cookie.
 */
function corsHeaders(request, env) {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  const allowed = String(env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (!allowed.includes(origin)) return null;
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, PUT, DELETE",
    "access-control-allow-headers": "authorization, content-type",
    "access-control-max-age": "86400",
    vary: "Origin",
  };
}

function withCors(response, cors) {
  if (!cors) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(cors)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}

/** A "slow_down" says how long to wait in a header too, where an HTTP client looks for it. */
function withRetryAfter(response) {
  const headers = new Headers(response.headers);
  headers.set("retry-after", String(RETRY_SECONDS));
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request, env) {
    const started = Date.now();
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: cors ? 204 : 403, headers: cors ?? {} });
    }

    const path = url.pathname.length > 1 && url.pathname.endsWith("/") ? url.pathname.slice(0, -1) : url.pathname;
    const route = match(routesFor(env), request.method, path);
    let response;
    let word;
    try {
      // Counted before anything is read or written, a path that doesn't exist included.
      await limit(env, request, route?.name);
      if (!route) throw new Refusal(404, "not_found");
      response = await route.handler({ request, env, url, params: route.params });
    } catch (error) {
      if (error instanceof Refusal) {
        word = error.code;
        response = refusalAnswer(error);
        if (word === "slow_down") response = withRetryAfter(response);
      } else {
        word = "error";
        // What an error says may quote what it was given, so only its kind is
        // kept. The one exception is SQLite's own message (D1_ERROR), which
        // names tables, columns, and constraints and never a bound value.
        // D1's other kinds (D1_TYPE_ERROR quotes the value it couldn't bind)
        // are logged by name alone.
        const message = String(error?.message ?? "");
        const d1 = /^D1_[A-Z_]+/.exec(message)?.[0];
        console.error(
          JSON.stringify({
            at: now(),
            route: route?.name ?? "unmatched",
            failure: error?.name ?? "Error",
            ...(d1 ? { d1 } : {}),
            ...(d1 === "D1_ERROR" ? { detail: message.slice(0, 300) } : {}),
          }),
        );
        response = refusalAnswer(new Refusal(500, "error"));
      }
    }
    console.log(
      JSON.stringify({
        at: now(),
        route: route?.name ?? "unmatched",
        status: response.status,
        ...(word ? { refused: word } : {}),
        ms: Date.now() - started,
      }),
    );
    return withCors(response, cors);
  },

  // Every hour: the requests that have waited seven days, and the sweep (src/scheduled.js).
  scheduled,
};
