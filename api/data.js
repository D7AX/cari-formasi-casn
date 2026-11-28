// Fungsi server Vercel: mengambil data formasi dari BKN, meringkasnya, lalu menyimpannya di cache 5 menit.
const API = process.env.BKN_API || "https://api-rekrutmen.bkn.go.id/portal/api/spf";
const HEAD = {
  "User-Agent": "Mozilla/5.0",
  "Accept": "application/json",
  "Origin": "https://sscasn.bkn.go.id",
  "Referer": "https://sscasn.bkn.go.id/"
};

async function fetchBKN() {
  let last;
  for (const [method, body] of [["GET", undefined], ["POST", "{}"]]) {
    try {
      const headers = body ? { ...HEAD, "Content-Type": "application/json" } : HEAD;
      const r = await fetch(API, { method, headers, body, signal: AbortSignal.timeout(25000) });
      if (!r.ok) throw new Error(method + " HTTP " + r.status);
      const j = await r.json();
      const rows = Array.isArray(j) ? j : j.data;
      if (!Array.isArray(rows)) throw new Error("Format data tidak dikenali");
      return rows;
    } catch (e) { last = e; }
  }
  throw last;
}

// Persyaratan hanya punya sedikit versi unik, jadi dikirim sekali lalu dirujuk lewat nomor (_p).
function compact(rows) {
  const sets = [], idx = new Map();
  for (const r of rows) {
    const key = JSON.stringify(r.persyaratan ?? null);
    let i = idx.get(key);
    if (i === undefined) { i = sets.length; idx.set(key, i); sets.push(r.persyaratan ?? null); }
    r._p = i;
    delete r.persyaratan;
  }
  return JSON.stringify({ data: rows, persyaratan_sets: sets });
}

module.exports = async (req, res) => {
  try {
    const body = compact(await fetchBKN());
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");
    res.status(200).send(body);
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: String(e && e.message || e) });
  }
};
