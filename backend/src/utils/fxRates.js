// Fiat exchange rates (base USD) used to show user balances in their local currency.
// Free sources, no API key needed. Cached for 6 hours; the last good result is
// kept if a refresh fails, so the dashboard never breaks because of a rate outage.

const TTL = 6 * 60 * 60 * 1000;

let cache = null; // { base, rates, updatedAt, source }
let expiry = 0;
let inflight = null;

async function fromOpenErApi() {
  const res = await fetch("https://open.er-api.com/v6/latest/USD", {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`open.er-api ${res.status}`);
  const data = await res.json();
  if (data.result !== "success" || !data.rates?.EUR) {
    throw new Error("open.er-api returned incomplete data");
  }
  return {
    base: "USD",
    rates: data.rates,
    updatedAt: data.time_last_update_utc
      ? new Date(data.time_last_update_utc).toISOString()
      : new Date().toISOString(),
    source: "open.er-api.com",
  };
}

async function fromFrankfurter() {
  const res = await fetch("https://api.frankfurter.app/latest?from=USD", {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`frankfurter ${res.status}`);
  const data = await res.json();
  if (!data.rates?.EUR) throw new Error("frankfurter returned incomplete data");
  return {
    base: "USD",
    rates: { USD: 1, ...data.rates },
    updatedAt: new Date(data.date).toISOString(),
    source: "frankfurter.app",
  };
}

async function refresh() {
  try {
    return await fromOpenErApi();
  } catch (err) {
    console.warn("[fx] primary source failed:", err.message);
    return await fromFrankfurter();
  }
}

export async function getFxRates() {
  if (cache && Date.now() < expiry) return cache;
  if (!inflight) {
    inflight = refresh()
      .then((fresh) => {
        cache = fresh;
        expiry = Date.now() + TTL;
        return cache;
      })
      .catch((err) => {
        console.error("[fx] all sources failed:", err.message);
        // Keep serving the last good rates; retry again in 10 minutes
        expiry = Date.now() + 10 * 60 * 1000;
        return cache || { base: "USD", rates: { USD: 1 }, updatedAt: null, source: "none" };
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}