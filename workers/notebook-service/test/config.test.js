// wrangler.jsonc, held to what the two environments must and must not have.
// Production is prepared and not deployed (README, "Production"); what would
// make it unsafe is a line copied across from the preview, and a config has
// no other test.
import { describe, expect, it } from "vitest";
import raw from "../wrangler.jsonc?raw";
import packageJson from "../package.json?raw";
import workflow from "../../../.github/workflows/notebook-service-deploy.yml?raw";
import vectorsText from "../../../test/fixtures/notebook-crypto-vectors.json?raw";
import { env as bindings } from "cloudflare:workers";
import { currentServiceKey, isPointText } from "../src/spare.js";
import { attestOut } from "../src/attestation.js";
import { APP_ID, PACKAGE, playConsole } from "./attest-kit.js";

const vectors = JSON.parse(vectorsText);
// .dev.vars.example, read by vitest.config.js: Vite won't import a file of that name as text.
const devVarsExample = bindings.TEST_DEV_VARS_EXAMPLE;

/** JSON with comments, read: line comments outside strings are dropped. */
function readJsonc(text) {
  let out = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      out += c;
      if (c === "\\") out += text[++i];
      else if (c === '"') inString = false;
    } else if (c === '"') {
      inString = true;
      out += c;
    } else if (c === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else out += c;
  }
  return JSON.parse(out);
}

const config = readJsonc(raw);
const { preview, production } = config.env;
/** The private beta's address (BVJ, 2026-12-18), production's until the launch. */
const BETA = "https://beta2027.litbible.net";
const scripts = JSON.parse(packageJson).scripts;

describe("the top level", () => {
  it("has no binding, no route, no variable, and no trigger, so a command with no --env reaches nothing", () => {
    for (const key of ["d1_databases", "routes", "route", "vars", "triggers", "ratelimits", "secrets", "kv_namespaces", "r2_buckets"]) {
      expect(config[key], key).toBeUndefined();
    }
    expect(config.workers_dev).toBe(false);
    expect(config.preview_urls).toBe(false);
    expect(Object.keys(config.env).sort()).toEqual(["preview", "production"]);
  });

  it("stores no log: a stored event carries the address asked for, ids and all (Audit 9, decision 4)", () => {
    expect(config.observability).toEqual({ enabled: false });
    for (const [name, env] of Object.entries(config.env)) {
      expect(env.observability, name).toBeUndefined();
    }
  });

  it("is named by every npm script that reaches Cloudflare or a database", () => {
    for (const [name, command] of Object.entries(scripts)) {
      if (!/wrangler/.test(command)) continue;
      expect(command, name).toMatch(/--env (preview|production)\b/);
    }
  });
});

describe("production", () => {
  it("has nothing of the preview's way in, and no dev server", () => {
    const text = JSON.stringify(production);
    expect(text).not.toMatch(/PREVIEW/i);
    expect(text).not.toContain("localhost");
    expect(production.vars.PASSKEY_LOCAL_ORIGINS).toBeUndefined();
    expect(production.secrets.required).not.toContain("PREVIEW_SECRET");
  });

  it("requires Turnstile's secret, Apple's key, and its service key to deploy, as the preview does (BVJ, 2026-12-17 and 2026-12-18)", () => {
    expect(production.secrets).toEqual({ required: ["TURNSTILE_SECRET", "APPLE_PRIVATE_KEY", "SERVICE_KEY_1"] });
  });

  it("names itself production, answers at its own address, and lets the website and the beta address call it", () => {
    expect(production.vars.ENVIRONMENT).toBe("production");
    expect(production.vars.ALLOWED_ORIGINS).toBe(`https://litbible.net,${BETA}`);
    expect(production.routes).toEqual([{ pattern: "notebook.litbible.net", custom_domain: true }]);
  });

  // The private beta's address serves Featherboa's branch to its testers, who
  // sign in to production (BVJ, 2026-12-18). It comes out of both lists at the
  // launch, and the preview never takes it.
  it("takes the beta address in both of its lists, and the preview in neither", () => {
    expect(production.vars.ALLOWED_ORIGINS.split(",")).toContain(BETA);
    expect(production.vars.PASSKEY_ORIGINS.split(",")).toContain(BETA);
    expect(JSON.stringify(preview)).not.toContain("beta2027");
  });

  it("has a database of its own, never the preview's", () => {
    expect(production.d1_databases).toHaveLength(1);
    const [db] = production.d1_databases;
    expect(db.binding).toBe("DB");
    expect(db.database_name).toBe("litbible-notebook");
    expect(db.database_id).not.toBe(preview.d1_databases[0].database_id);
    // The one BVJ made on 2026-12-18, held to the United States: the placeholder of zeros is gone.
    expect(db.database_id).toBe("4478034d-c84c-400f-a6d9-f4754cff45ea");
    expect(db.migrations_dir).toBe("migrations");
  });

  it("takes the same passkeys as the preview, without the dev server's, and the beta address after the website's", () => {
    expect(production.vars.PASSKEY_RP_ID).toBe(preview.vars.PASSKEY_RP_ID);
    const [site, ...rest] = preview.vars.PASSKEY_ORIGINS.split(",");
    expect(site).toBe("https://litbible.net");
    expect(production.vars.PASSKEY_ORIGINS).toBe([site, BETA, ...rest].join(","));
  });

  it("takes the preview's identifiers for Apple and Google, BDR's second Apple key included (BVJ, 2026-11-30)", () => {
    for (const name of ["APPLE_CLIENT_IDS", "APPLE_TEAM_ID", "APPLE_KEY_ID", "GOOGLE_CLIENT_IDS"]) {
      expect(production.vars[name], name).toBe(preview.vars[name]);
    }
  });

  it("names Google's two clients in the preview, the iOS app's and the website's, and nothing else", () => {
    const ids = preview.vars.GOOGLE_CLIENT_IDS.split(",");
    expect(ids).toEqual([
      "1077802480171-dmm6co1mbb3ilil8nbr37hv42911avnv.apps.googleusercontent.com",
      "1077802480171-od1iajkj8auoqvh4h1k2a1ge2j8g7jm3.apps.googleusercontent.com",
    ]);
  });

  it("never writes Apple's key into the file, in either environment", () => {
    for (const env of [preview, production]) expect(env.vars.APPLE_PRIVATE_KEY).toBeUndefined();
    expect(raw).not.toMatch(/APPLE_PRIVATE_KEY"\s*:/);
    expect(raw).not.toContain("PRIVATE KEY-----");
  });

  it("turns Sign in with Apple on in both: the iOS app and the Services ID, the team, the key's id, and the key required", () => {
    for (const env of [preview, production]) {
      expect(env.vars.APPLE_CLIENT_IDS.split(",")).toEqual(["com.litbible.app", "com.litbible.web"]);
      expect(env.vars.APPLE_TEAM_ID).toMatch(/^[A-Z0-9]{10}$/);
      expect(env.vars.APPLE_KEY_ID).toMatch(/^[A-Z0-9]{10}$/);
      expect(env.secrets.required).toContain("APPLE_PRIVATE_KEY");
    }
  });

  it("never writes Turnstile's secret into the file, in either environment", () => {
    for (const env of [preview, production]) expect(env.vars.TURNSTILE_SECRET).toBeUndefined();
    expect(raw).not.toMatch(/TURNSTILE_SECRET"\s*:/);
  });

  it("turns Turnstile on in both, with the one widget BVJ made (2026-11-25): its site key, and its secret required", () => {
    expect(preview.vars.TURNSTILE_SITE_KEY).toMatch(/^0x4[A-Za-z0-9_-]{10,}$/);
    expect(production.vars.TURNSTILE_SITE_KEY).toBe(preview.vars.TURNSTILE_SITE_KEY);
    for (const env of [preview, production]) expect(env.secrets.required).toContain("TURNSTILE_SECRET");
  });
});

describe("what both environments must have, each written out (a named environment inherits none of it)", () => {
  for (const [name, env] of [["preview", preview], ["production", production]]) {
    it(`${name}: the hourly trigger, and all three limiters with the spec's numbers`, () => {
      expect(env.triggers).toEqual({ crons: ["17 * * * *"] });
      expect(env.ratelimits.map((l) => [l.name, l.simple])).toEqual([
        ["SIGN_IN_LIMIT", { limit: 60, period: 60 }],
        ["REQUEST_LIMIT", { limit: 1200, period: 60 }],
        // POST /rows (BVJ, 2026-11-26; Audit 9, SV9-1).
        ["PUSH_LIMIT", { limit: 120, period: 60 }],
      ]);
    });
  }

  it("gives each limiter a namespace of its own, so the preview's traffic never counts against production's", () => {
    const ids = [...preview.ratelimits, ...production.ratelimits].map((l) => l.namespace_id);
    expect(ids).toHaveLength(6);
    expect(new Set(ids).size).toBe(6);
    for (const id of ids) expect(id).toMatch(/^[1-9]\d*$/);
  });
});

describe("the preview", () => {
  it("is the only environment with the preview's way in, and requires its secrets to deploy", () => {
    expect(preview.vars.ENVIRONMENT).toBe("preview");
    expect(preview.vars.PREVIEW_SIGN_IN).toBe("on");
    expect(preview.secrets).toEqual({ required: ["PREVIEW_SECRET", "TURNSTILE_SECRET", "APPLE_PRIVATE_KEY", "SERVICE_KEY_1"] });
  });
});

describe("the apps' attestation (src/attestation.js)", () => {
  const SECRETS = ["PLAY_INTEGRITY_DECRYPTION_KEY", "PLAY_INTEGRITY_VERIFICATION_KEY"];

  it("names the same two apps in both environments: the iOS app of the team that signs in with Apple, and the Android app", () => {
    for (const env of [preview, production]) {
      expect(env.vars.APP_ATTEST_APP_ID).toBe(`${env.vars.APPLE_TEAM_ID}.${env.vars.APPLE_CLIENT_IDS.split(",")[0]}`);
      expect(env.vars.APP_ATTEST_APP_ID).toBe(APP_ID);
      expect(env.vars.PLAY_INTEGRITY_PACKAGE).toBe(PACKAGE);
    }
  });

  it("never writes either of Play Console's keys into the file", () => {
    for (const env of [preview, production]) for (const name of SECRETS) expect(env.vars[name], name).toBeUndefined();
    expect(raw).not.toMatch(/PLAY_INTEGRITY_(DECRYPTION|VERIFICATION)_KEY"\s*:/);
  });

  // STUDY-DESK-ENCRYPTION.md, "What the deployment holds, and who provides it."
  it("is never required on the preview", () => {
    expect(preview.vars).not.toHaveProperty("ATTESTATION_REQUIRED");
  });

  it("is off in production until the change that opens accounts, and is \"on\" or absent, never another word", () => {
    // That change makes this "on"; the test after this one then holds what must come with it.
    expect(production.vars.ATTESTATION_REQUIRED).toBeUndefined();
  });

  /** What an environment that requires the proof lacks of checking both kinds: a phone of the kind it can't check could make no account. */
  const lacking = ({ vars, secrets }) =>
    "ATTESTATION_REQUIRED" in vars
      ? [
          ...(vars.ATTESTATION_REQUIRED === "on" ? [] : ["ATTESTATION_REQUIRED"]),
          ...["APP_ATTEST_APP_ID", "PLAY_INTEGRITY_PACKAGE"].filter((name) => !vars[name]),
          ...SECRETS.filter((name) => !secrets.required.includes(name)),
        ]
      : [];

  it("checks both kinds wherever it is required: both names, and both of Play Console's keys required to deploy", () => {
    for (const [name, env] of Object.entries({ preview, production })) expect(lacking(env), name).toEqual([]);
    // The rule itself, tried on production as it will be: "on" alone isn't enough.
    const on = (more = []) => ({ vars: { ...production.vars, ATTESTATION_REQUIRED: "on" }, secrets: { required: [...production.secrets.required, ...more] } });
    expect(lacking(on())).toEqual(SECRETS);
    expect(lacking(on(SECRETS.slice(0, 1)))).toEqual(SECRETS.slice(1));
    expect(lacking(on(SECRETS))).toEqual([]);
    expect(lacking({ ...on(SECRETS), vars: { ...production.vars, ATTESTATION_REQUIRED: "yes" } })).toEqual(["ATTESTATION_REQUIRED"]);
  });

  it("says what each environment checks today: App Attest, not required; and both once the two keys are set", async () => {
    const { settings } = await playConsole();
    for (const env of [preview, production]) {
      expect(attestOut(env.vars)).toEqual({ with: ["appAttest"], required: false });
      expect(attestOut({ ...env.vars, ...settings })).toEqual({ with: ["appAttest", "playIntegrity"], required: false });
    }
  });
});

describe("the service key (the spare key; src/spare.js)", () => {
  const privateNames = (vars) => Object.keys(vars).filter((name) => /^SERVICE_KEY_[0-9]+$/.test(name));

  it("names each environment's current key, gives its public half, and requires its private half as a secret", () => {
    for (const [name, env] of Object.entries({ preview, production })) {
      const sk = env.vars.SERVICE_KEY_CURRENT;
      expect(sk, name).toMatch(/^[1-9][0-9]{0,8}$/);
      expect(isPointText(env.vars[`SERVICE_KEY_PUBLIC_${sk}`]), name).toBe(true);
      expect(env.secrets.required, name).toContain(`SERVICE_KEY_${sk}`);
      // With a secret set, the configuration is one the service takes as its current key.
      expect(currentServiceKey({ ...env.vars, [`SERVICE_KEY_${sk}`]: "set, and never read by this test" }), name).toEqual({
        sk: Number(sk),
        public: env.vars[`SERVICE_KEY_PUBLIC_${sk}`],
      });
    }
  });

  it("requires a secret for every key either environment gives a public half for, so no stored holder is dead by an oversight", () => {
    for (const env of [preview, production]) {
      const publics = Object.keys(env.vars).filter((name) => name.startsWith("SERVICE_KEY_PUBLIC_"));
      expect(publics.length).toBeGreaterThanOrEqual(1);
      for (const name of publics) {
        expect(isPointText(env.vars[name]), name).toBe(true);
        expect(env.secrets.required, name).toContain(name.replace("_PUBLIC", ""));
      }
    }
  });

  it("never writes a private half into the file, in either environment", () => {
    for (const env of [preview, production]) expect(privateNames(env.vars)).toEqual([]);
    // Nothing in the file is the length and alphabet of a private half (32 bytes of base64url) but a comment's words.
    const values = [preview, production].flatMap((env) => Object.values(env.vars));
    expect(values.filter((value) => /^[A-Za-z0-9_-]{43}$/.test(value))).toEqual([]);
  });

  it("gives production a key of its own, made 2026-12-18, and never the preview's", () => {
    expect(production.vars.SERVICE_KEY_CURRENT).toBe("1");
    expect(production.vars.SERVICE_KEY_PUBLIC_1).toBe("BKuPXjziqdZxOjmqo9g7SgdnKx07-ZO2T5T2mpZlhflxkODaHSaDCsRIlrfq7B_UfV5CGrxkU0vYSfXW4Ki9mio");
    for (const name of Object.keys(preview.vars).filter((n) => n.startsWith("SERVICE_KEY_PUBLIC_"))) {
      expect(JSON.stringify(production)).not.toContain(preview.vars[name]);
    }
  });

  it("gives a local run the test vectors' key 1, both halves, in .dev.vars.example, and nothing else that looks like a key", () => {
    const [key] = vectors.serviceHolder.serviceKeys;
    const b64 = (hex) => Buffer.from(hex, "hex").toString("base64url");
    const lines = Object.fromEntries(
      devVarsExample
        .split(/\r?\n/)
        .filter((line) => /^[A-Z_0-9]+=/.test(line))
        .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
    );
    expect(lines).toEqual({ PREVIEW_SECRET: "", [`SERVICE_KEY_${key.sk}`]: b64(key.d), [`SERVICE_KEY_PUBLIC_${key.sk}`]: b64(key.public) });
    // The pair is one the service loads: the same check a deployment's pair gets.
    expect(currentServiceKey({ ...preview.vars, ...lines })).toEqual({ sk: key.sk, public: b64(key.public) });
  });

  it("is not the test vectors' key: that one is published, and is for the tests and a local run alone", () => {
    for (const env of [preview, production]) {
      for (const name of Object.keys(env.vars).filter((n) => n.startsWith("SERVICE_KEY_PUBLIC_"))) {
        for (const key of vectors.serviceHolder.serviceKeys) expect(env.vars[name]).not.toBe(Buffer.from(key.public, "hex").toString("base64url"));
      }
    }
  });
});

describe("the deploy workflow", () => {
  it("deploys production only when asked by hand, never on a push", () => {
    const job = workflow.slice(workflow.indexOf("\n  deploy-production:"));
    expect(job.length).toBeGreaterThan(200);
    const condition = /if: >-\n([\s\S]*?)\n    runs-on/.exec(job)[1];
    expect(condition).toContain("vars.NOTEBOOK_PRODUCTION_DEPLOYS == 'on'");
    expect(condition).toContain("github.event_name == 'workflow_dispatch'");
    expect(condition).toContain("inputs.environment == 'production'");
    expect(condition).not.toContain("push");
    expect(job).toContain("environment: notebook-production");
  });

  it("never names production in a job that runs on a push", () => {
    const previewJob = workflow.slice(workflow.indexOf("\n  deploy:"), workflow.indexOf("\n  rollback:"));
    expect(previewJob).not.toContain("--env production");
    expect(previewJob).toContain("--env preview");
  });

  // Audit 9, SEC9-2, SV9-2, and SV9-3 (BVJ, 2026-11-26).
  const JOBS = ["test", "deploy", "rollback", "deploy-production", "rollback-production"];
  /** One job's text, from its key to the next job's. */
  function job(name) {
    const start = workflow.indexOf(`\n  ${name}:\n`);
    expect(start, name).toBeGreaterThan(-1);
    const rest = workflow.slice(start + 1);
    const next = rest.slice(1).search(/\n  [a-z-]+:\n/);
    return next === -1 ? rest : rest.slice(0, next + 1);
  }

  it("tests in a job with no secret, and deploys from an install that runs no package's scripts", () => {
    expect(job("test")).not.toContain("secrets.");
    expect(job("test")).not.toContain("environment:");
    expect(job("test")).toContain("npm test");
    for (const name of JOBS.slice(1)) {
      const text = job(name);
      expect(text, name).toContain("npm ci --ignore-scripts");
      expect(text, name).not.toMatch(/npm ci\s*\n/);
      expect(text, name).not.toContain("npm test");
    }
    expect(job("deploy")).toContain("needs: test");
    expect(job("deploy-production")).toContain("needs: test");
  });

  it("rolls production back from an environment of its own, and every rollback in a queue apart from the deploys", () => {
    expect(job("deploy-production")).toMatch(/environment: notebook-production\n/);
    expect(job("rollback-production")).toMatch(/environment: notebook-production-rollback\n/);
    const group = (name) => /concurrency:\n\s+group: (\S+)/.exec(job(name))?.[1];
    const groups = JOBS.slice(1).map(group);
    expect(groups.every(Boolean)).toBe(true);
    expect(new Set(groups).size).toBe(groups.length);
    // No queue for the whole workflow, which would put a rollback behind a deploy again.
    expect(workflow.slice(0, workflow.indexOf("\njobs:\n"))).not.toMatch(/^concurrency:/m);
  });

  it("pins every action by its commit, and keeps no token on disk after a checkout", () => {
    const uses = [...workflow.matchAll(/uses: (\S+)/g)].map((m) => m[1]);
    expect(uses.length).toBeGreaterThan(0);
    for (const action of uses) expect(action).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/);
    const checkouts = workflow.match(/uses: actions\/checkout@/g).length;
    expect(workflow.match(/persist-credentials: false/g)?.length).toBe(checkouts);
  });
});
