// Regression tests: every Content-Security-Policy variant the site sends must
// let the Cloudflare Turnstile widget load.
//
// Why both variants, not just the auth one (phase turnstile-csp-soft-nav):
// public pages send the static CSP from next.config.ts, auth pages send the
// nonce CSP from middleware. A client-side navigation (next/link, or
// router.push from a buy button) from a public page to /login or /register
// keeps the FIRST page's policy, because the document is never reloaded. So
// the static policy is what governs Turnstile on any login reached by a
// click, and on the newsletter form on public pages. From 2026-06-22 to
// 2026-12-08 the static policy did not allow the Turnstile origin, which
// left Log In, Create Account and Subscribe disabled with no error.
//
// Uses Node's built-in node:test + node:assert (no new dependencies). Run on
// demand from the CLI with the pinned ephemeral loader:
//
//   npx --yes tsx@4.19.2 --test tests/csp-turnstile.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";

import { buildNonceCsp, buildStaticCsp } from "../src/lib/csp";
import { TURNSTILE_ORIGIN, TURNSTILE_SCRIPT_URL } from "../src/lib/turnstile";

const TEST_NONCE = "dGVzdG5vbmNl";

const POLICIES: { name: string; policy: string; nonce?: string }[] = [
  { name: "static (public pages)", policy: buildStaticCsp() },
  { name: "nonce (auth and account pages)", policy: buildNonceCsp(TEST_NONCE), nonce: TEST_NONCE },
];

// Source list for one directive, or undefined when the policy omits it.
function directive(policy: string, name: string): string[] | undefined {
  for (const part of policy.split(";")) {
    const [directiveName, ...sources] = part.trim().split(/\s+/);
    if (directiveName === name) return sources;
  }
  return undefined;
}

// CSP fallback order for a <script src> element.
function scriptElementSources(policy: string): string[] {
  return (
    directive(policy, "script-src-elem") ??
    directive(policy, "script-src") ??
    directive(policy, "default-src") ??
    []
  );
}

// True when a host-source list admits the URL, following CSP path rules: a
// source with no path (or "/") matches any path on its origin, a path ending
// in "/" matches as a directory prefix, any other path must match exactly,
// and the URL's query string is ignored. Also accepts "*" and a bare scheme.
function hostSourcesAllow(sources: string[], url: string): boolean {
  const target = new URL(url);
  return sources.some((source) => {
    if (source === "*" || source === target.protocol) return true;
    if (!/^https?:\/\/[^*]/.test(source)) return false;
    const allowed = new URL(source);
    if (allowed.origin !== target.origin) return false;
    if (allowed.pathname === "/") return true;
    return allowed.pathname.endsWith("/")
      ? target.pathname.startsWith(allowed.pathname)
      : target.pathname === allowed.pathname;
  });
}

// Whether the policy lets Turnstile.tsx's createElement("script") load the
// widget. Under 'strict-dynamic' (CSP3) host lists are ignored and a script
// inserted by an already-trusted bundle inherits trust, which is how the auth
// pages load it; that trust starts from the nonce, so both must be present.
// Without 'strict-dynamic', the origin must be listed.
function allowsTurnstileScript(policy: string, nonce?: string): boolean {
  const sources = scriptElementSources(policy);
  if (sources.includes("'strict-dynamic'")) {
    return nonce !== undefined && sources.includes(`'nonce-${nonce}'`);
  }
  return hostSourcesAllow(sources, TURNSTILE_SCRIPT_URL);
}

test("the widget script is served from the shared Turnstile origin", () => {
  assert.equal(new URL(TURNSTILE_SCRIPT_URL).origin, TURNSTILE_ORIGIN);
});

// Shape checks, so the script test below cannot pass for the wrong reason.
test("static CSP stays nonce-free and lists the Turnstile origin", () => {
  const sources = scriptElementSources(buildStaticCsp());
  // A nonce or a hash here would make browsers ignore 'unsafe-inline',
  // breaking the prerendered pages' inline scripts, and 'strict-dynamic'
  // would also make CSP3 browsers ignore the host list. Public pages have no
  // per-request nonce to trust instead.
  assert.ok(!sources.includes("'strict-dynamic'"), `Got: ${sources.join(" ")}`);
  assert.ok(!sources.some((s) => s.startsWith("'nonce-")), `Got: ${sources.join(" ")}`);
  assert.ok(!sources.some((s) => /^'sha(256|384|512)-/.test(s)), `Got: ${sources.join(" ")}`);
  assert.ok(hostSourcesAllow(sources, TURNSTILE_SCRIPT_URL), `Got: ${sources.join(" ")}`);
});

test("nonce CSP carries the request nonce and 'strict-dynamic'", () => {
  const sources = scriptElementSources(buildNonceCsp(TEST_NONCE));
  assert.ok(sources.includes(`'nonce-${TEST_NONCE}'`), `Got: ${sources.join(" ")}`);
  assert.ok(sources.includes("'strict-dynamic'"), `Got: ${sources.join(" ")}`);
});

for (const { name, policy, nonce } of POLICIES) {
  test(`${name} CSP allows the Turnstile script`, () => {
    assert.ok(
      allowsTurnstileScript(policy, nonce),
      `script-src must allow ${TURNSTILE_ORIGIN}: Turnstile is blocked, so ` +
        `login, register and newsletter submit buttons stay disabled. Got: ` +
        `${scriptElementSources(policy).join(" ")}`,
    );
  });

  test(`${name} CSP allows the Turnstile iframe`, () => {
    const sources = directive(policy, "frame-src") ?? directive(policy, "default-src") ?? [];
    assert.ok(
      hostSourcesAllow(sources, `${TURNSTILE_ORIGIN}/cdn-cgi/challenge-platform/`),
      `frame-src must allow ${TURNSTILE_ORIGIN}. Got: ${sources.join(" ")}`,
    );
  });

  test(`${name} CSP allows Turnstile network calls`, () => {
    const sources = directive(policy, "connect-src") ?? directive(policy, "default-src") ?? [];
    assert.ok(
      hostSourcesAllow(sources, `${TURNSTILE_ORIGIN}/cdn-cgi/challenge-platform/`),
      `connect-src must allow ${TURNSTILE_ORIGIN}. Got: ${sources.join(" ")}`,
    );
  });
}
