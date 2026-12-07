import { cacheLife } from "next/cache";

// Today's 30-year fixed mortgage rate, shown as a reference on the Mortgage & DSCR Calculator. It's the Optimal Blue
// 30-year fixed conforming index (built from actual rate locks, published every business day) from the St. Louis
// Fed's FRED data service. It's for conventional loans, not DSCR loans, which lenders price deal by deal.

const env = (key: string) => process.env[key]?.trim().replace(/^["']|["']$/g, "") || undefined;

export type Benchmark = { rate: number; date: string };

/** The latest daily rate, or null if FRED isn't set up or doesn't answer (the calculator then just leaves it out). */
export async function getDailyMortgageRate(): Promise<Benchmark | null> {
  "use cache";
  cacheLife("hours");

  const key = env("FRED_API_KEY");
  if (!key) return null;
  // FRED_URL is only for testing against a stand-in.
  const base = env("FRED_URL") ?? "https://api.stlouisfed.org";
  const url = `${base}/fred/series/observations?series_id=OBMMIC30YF&api_key=${encodeURIComponent(key)}&file_type=json&sort_order=desc&limit=10`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      console.error("[rates] FRED error", res.status);
      return null;
    }
    const data = (await res.json()) as { observations?: { date: string; value: string }[] };
    // Days without a reading come back as "."; use the most recent real one.
    const latest = data.observations?.find((o) => Number.isFinite(Number(o.value)) && o.value !== "");
    return latest ? { rate: Number(latest.value), date: latest.date } : null;
  } catch (err) {
    console.error("[rates] Could not reach FRED", err);
    return null;
  }
}
