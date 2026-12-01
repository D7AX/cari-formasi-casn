// Fungsi server Vercel: mengambil data formasi dari BKN, meringkasnya, lalu menyimpannya di cache 5 menit.
const zlib = require("zlib");
const API = process.env.BKN_API || "https://api-rekrutmen.bkn.go.id/portal/api/spf";
const HEAD = {
  "User-Agent": "Mozilla/5.0",
  "Accept": "application/json",
  "Origin": "https://sscasn.bkn.go.id",
  "Referer": "https://sscasn.bkn.go.id/"
};

async function fetchBKN() {
  const errs = [];
  for (const [method, body] of [["GET", undefined], ["GET", undefined], ["POST", "{}"]]) {
    if (errs.length) await new Promise(r => setTimeout(r, 1000));
    try {
      const headers = body ? { ...HEAD, "Content-Type": "application/json" } : HEAD;
      const r = await fetch(API, { method, headers, body, signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(method + " HTTP " + r.status + " " + (await r.text()).slice(0, 150));
      const j = await r.json();
      const rows = Array.isArray(j) ? j : j.data;
      if (!Array.isArray(rows)) throw new Error("Format data tidak dikenali");
      return rows;
    } catch (e) { errs.push(String(e && e.message || e)); }
  }
  throw new Error(errs.join(" | "));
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
    res.setHeader("Vary", "Accept-Encoding");
    // Dimampatkan agar tetap di bawah batas 4,5 MB respons Vercel walau jumlah formasi terus bertambah.
    if (/\bgzip\b/.test((req.headers && req.headers["accept-encoding"]) || "")) {
      res.setHeader("Content-Encoding", "gzip");
      res.status(200).send(zlib.gzipSync(body));
    } else {
      res.status(200).send(body);
    }
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: String(e && e.message || e) });
  }
};
