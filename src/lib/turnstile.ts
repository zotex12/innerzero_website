// Phase turnstile-csp-soft-nav. Single source of truth for where the
// Cloudflare Turnstile widget script comes from. Both the widget
// (src/components/ui/Turnstile.tsx) and the CSP builders (src/lib/csp.ts)
// read these, so the script the browser loads and the origin the policy
// allows cannot drift apart. tests/csp-turnstile.test.ts enforces it.
//
// Constants only: csp.ts imports this by relative path from next.config.ts
// and from middleware, so it must stay free of Node and browser APIs.

export const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

export const TURNSTILE_SCRIPT_URL = `${TURNSTILE_ORIGIN}/turnstile/v0/api.js?render=explicit`;
