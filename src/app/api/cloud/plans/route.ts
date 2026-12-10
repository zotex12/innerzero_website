import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

// This endpoint is intentionally public and MUST stay read-only.
// It uses the anon Supabase key — SELECT policies on cloud_plans and
// model_tiers permit `active = true` reads for the anon role. Never
// reintroduce the service-role client here.

// Phase vercel-usage-prefetch-cache. Plans and tiers change rarely and are
// the same for every caller (/pricing, /account, and the desktop app, which
// GETs this without auth and keeps it for an hour), yet every call ran a
// function and two Supabase queries (live: X-Vercel-Cache MISS each time).
// Vercel's CDN now serves it: fresh for 10 minutes, then up to an hour stale
// while one background request refreshes it. Only a fully successful read is
// cached; if either query errors the response is no-store, so a transient
// Supabase failure never pins an empty plan list. Body and status unchanged.
// Checkout does not read this route; it looks up prices server-side.
const CDN_CACHE_CONTROL = "max-age=600, stale-while-revalidate=3600";

export async function GET() {
  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [plansResult, tiersResult] = await Promise.all([
    supabase
      .from("cloud_plans")
      .select(
        "id, name, plan_type, usage_amount, price_pence, tier_access, sort_order"
      )
      .eq("active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("model_tiers")
      .select("id, name, usage_multiplier, models, sort_order")
      .eq("active", true)
      .order("sort_order", { ascending: true }),
  ]);

  if (plansResult.error) {
    console.error("[cloud/plans] cloud_plans query error:", plansResult.error.message);
  }
  if (tiersResult.error) {
    console.error("[cloud/plans] model_tiers query error:", tiersResult.error.message);
  }

  const failed = Boolean(plansResult.error || tiersResult.error);

  return NextResponse.json(
    {
      plans: plansResult.data ?? [],
      model_tiers: tiersResult.data ?? [],
    },
    {
      headers: failed
        ? { "Cache-Control": "no-store" }
        : { "CDN-Cache-Control": CDN_CACHE_CONTROL },
    },
  );
}
