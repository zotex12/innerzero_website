"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function HeaderAuth() {
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoaded(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!loaded) {
    return <div className="h-9 w-22" aria-hidden="true" />;
  }

  // prefetch={false} on both links (phase vercel-usage-prefetch-cache).
  // /login and /account are dynamic nonce-CSP routes behind middleware, so a
  // viewport prefetch is an uncached function render on every page view
  // (live: X-Vercel-Cache MISS, private no-store) for a link most visitors
  // never click. A click still navigates client-side, so the Turnstile
  // soft-navigation path documented in WEBCLAUDE.md is unchanged.
  if (user) {
    return (
      <Link
        href="/account"
        prefetch={false}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
      >
        <User className="h-4 w-4" />
        Account
      </Link>
    );
  }

  return (
    <Link
      href="/login"
      prefetch={false}
      className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
    >
      Log In
    </Link>
  );
}
