"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from "react";
import { TURNSTILE_SCRIPT_URL } from "@/lib/turnstile";

export interface TurnstileRef {
  reset: () => void;
}

interface TurnstileProps {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: Record<string, unknown>,
      ) => string;
      remove: (widgetId: string) => void;
      reset: (widgetId: string) => void;
    };
  }
}

// One shared script load per page. Phase turnstile-csp-soft-nav: a failed
// load (blocked by CSP, an ad or script blocker, the network, a stalled
// request, or a response that loads without defining the API) now rejects
// every waiting widget instead of leaving them waiting forever, and clears
// itself so a later mount retries.
let scriptLoad: Promise<void> | null = null;

// A stalled request fires neither load nor error. Treat it as failed after
// this long so the form shows the reload message instead of a dead button.
const SCRIPT_TIMEOUT_MS = 15_000;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (scriptLoad) return scriptLoad;
  scriptLoad = new Promise<void>((resolve, reject) => {
    // Drop any tag left by an earlier failed attempt. Removing a tag does not
    // cancel its request: after a timeout the old script may still arrive and
    // run, and once it defines window.turnstile later loads resolve at once.
    document.querySelector(`script[src="${TURNSTILE_SCRIPT_URL}"]`)?.remove();
    const script = document.createElement("script");
    let settled = false;

    // Late load or error events after settling are ignored. fail only runs
    // asynchronously (timer, load or error event), after timer is assigned.
    const fail = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.remove();
      scriptLoad = null;
      reject(new Error("Failed to load Turnstile script"));
    };
    const timer = setTimeout(fail, SCRIPT_TIMEOUT_MS);
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (settled) return;
      if (!window.turnstile) {
        fail();
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return scriptLoad;
}

export const Turnstile = forwardRef<TurnstileRef, TurnstileProps>(
  function Turnstile({ onVerify, onExpire, onError }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    // Every form gates its submit button on a Turnstile token, so a widget
    // that never loads would leave the button disabled with no explanation.
    // This flag swaps the empty container for a visible message instead.
    const [loadFailed, setLoadFailed] = useState(false);

    // Latest-ref pattern: the Turnstile widget captures its callbacks once
    // at render(), so these refs let it always call the newest props. The
    // assignments live in a layout effect (not the render body) per the
    // react-hooks/refs rule. Layout effects run synchronously after every
    // commit, which matters because widget callbacks are not only
    // user-triggered (expiry and errors fire asynchronously): a passive
    // effect would leave a brief window where a callback could see a
    // stale prop.
    const onVerifyRef = useRef(onVerify);
    const onExpireRef = useRef(onExpire);
    const onErrorRef = useRef(onError);
    useLayoutEffect(() => {
      onVerifyRef.current = onVerify;
      onExpireRef.current = onExpire;
      onErrorRef.current = onError;
    });

    const resetWidget = useCallback(() => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    }, []);

    useImperativeHandle(ref, () => ({ reset: resetWidget }), [resetWidget]);

    const handleVerify = useCallback((token: string) => {
      onVerifyRef.current(token);
    }, []);

    const handleExpire = useCallback(() => {
      onExpireRef.current?.();
      // Auto-reset the widget so it generates a fresh challenge
      resetWidget();
    }, [resetWidget]);

    const handleError = useCallback(() => {
      onErrorRef.current?.();
    }, []);

    useEffect(() => {
      const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
      if (!siteKey || !containerRef.current) return;

      let mounted = true;

      loadScript()
        .then(() => {
          if (!mounted || !containerRef.current) return;
          if (!window.turnstile) {
            setLoadFailed(true);
            return;
          }

          widgetIdRef.current = window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            callback: handleVerify,
            "expired-callback": handleExpire,
            "error-callback": handleError,
            theme: "auto",
            size: "normal",
          });
        })
        .catch(() => {
          if (mounted) setLoadFailed(true);
        });

      return () => {
        mounted = false;
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
      };
    }, [handleVerify, handleExpire, handleError]);

    if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return null;

    if (loadFailed) {
      // A full reload fetches the page's own CSP and retries the script.
      return (
        <p role="alert" className="text-center text-sm text-error">
          The security check could not load.{" "}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded font-medium underline underline-offset-2 transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold focus-visible:ring-offset-2 focus-visible:ring-offset-bg-card"
          >
            Reload the page
          </button>{" "}
          to try again. If it keeps failing, a browser extension may be
          blocking it.
        </p>
      );
    }

    return <div ref={containerRef} className="flex justify-center" />;
  }
);
