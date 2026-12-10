"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

interface HoverPrefetchLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

// A next/link that prefetches only once the user shows intent (pointer
// hover or keyboard focus), not when it scrolls into view. Pattern from
// node_modules/next/dist/docs/01-app/02-guides/prefetching.md, "Hover-
// triggered prefetch": `prefetch={false}` disables both viewport and hover
// prefetch, and switching to `null` restores the default once intent shows.
//
// Phase vercel-usage-prefetch-cache. Used for the footer, whose ~18 internal
// links made every visit that reached the bottom of a page prefetch most of
// the site (75 RSC requests on one home visit, measured 2026-12-10). Clicks
// still navigate client-side; only the background prefetch is deferred.
export function HoverPrefetchLink({
  href,
  className,
  children,
}: HoverPrefetchLinkProps) {
  const [active, setActive] = useState(false);

  return (
    <Link
      href={href}
      className={className}
      prefetch={active ? null : false}
      onMouseEnter={() => setActive(true)}
      onFocus={() => setActive(true)}
    >
      {children}
    </Link>
  );
}
