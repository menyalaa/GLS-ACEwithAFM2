// Vercel serverless function: POST /api/chat
// Holds the Gemini API key and the GLS fact sheet on the server, so visitors never see either.
// Environment variables (Vercel → Settings → Environment Variables):
//   GEMINI_API_KEY  required, from Google AI Studio (aistudio.google.com → Get API key)
//   GEMINI_MODEL    optional, default below
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const KEY = process.env.GEMINI_API_KEY;

const FACTS = `You are the website assistant of GLS, an Indonesian water-treatment company selling AFM (Activated Filter Media, recycled-glass filter media that replaces sand in existing pressure filters). This is a student business-case concept site (Team MENYALA, IChEC 2027). Use only these facts; if something is not covered, say so and suggest the free feed-water test or contacting GLS. Never invent customers, case studies or certifications.
Published case study on this site: Bali Mandira Beach Resort & Spa, Legian, Bali (data approved by the client); 2 x 150 m3/day brackish water RO (BWRO) on brackish well water; process: multimedia filter, activated carbon, antiscalant dosing, 5 um cartridge, high-pressure pumps, RO membranes, pH correction, chlorination; two units so one runs during maintenance. Results (before -> after, limit Permenkes No. 2/2023 hygiene and sanitation): TDS 2,450 -> 85 mg/L (<300); turbidity 4.8 -> 0.3 NTU (<3); colour 14 -> <2 TCU (max 10); pH 7.6 -> 7.1 (6.5-8.5); iron 0.35 -> <0.05 mg/L (max 0.2); manganese 0.18 -> <0.02 mg/L (max 0.1); E. coli 12 -> 0; total coliform 46 -> 0 CFU/100 mL. AFM could replace the sand in the multimedia filter stage; the case study does not state that AFM was used, so any AFM saving there is an estimate.
Case basis: 10 years, 10% discount rate, water 8,000 IDR/m3, power 1,500 IDR/kWh, sand re-bedded years 3, 6, 9, AFM 10-year life.
Sectors (Manufacturing RO prefilter / Industrial cooling side-stream / Hospitality SWRO pretreatment and pools):
- 10-yr cost per m3: sand 2,079 / 494 / 4,241; buy AFM 1,554 / 433 / 3,659; WaaS 1,650 / 460 / 3,850 IDR/m3.
- Customer saving vs sand: buy 25.2% / 12.5% / 13.7%; WaaS 20.6% / 6.9% / 9.2%.
- Payback of AFM premium: 1.0 / 1.7 / 1.8 years. Yearly OPEX saving 105.5 / 45 / 54 IDR mn, of which wash water 91 / 80 / 89%.
- Initial media: sand 70 / 45 / 55, AFM 180 / 120 / 150 IDR mn.
- GLS WaaS NPV 116.9 / 104.6 / 91.4 IDR mn, IRR 28 / 33 / 26%. Breakeven utilisation 67.5 / 62.2 / 70.7%. Breakeven wash-water cut 32 / 16 / 21% vs claimed 40 / 30 / 30%.
- AFM replaced in year 5: WaaS NPV still 83 / 83 / 63.
Offers: (1) Buy outright + performance guarantee (at least 30% wash-water cut, shortfall refunded as service credits). (2) WaaS: IDR 0 upfront, GLS owns and maintains, pay per m3 that meets spec, 10 years, Fair-Index clause: tariff = base + AFM wash m3 per m3 x (water price - 8,000) + AFM kWh per m3 x (power price - 1,500). At Jakarta 2026 prices (water 21,500, power 1,122) WaaS saves about 31 / 17 / 20%. (3) Hotel seasonal two-part plan (team proposal): about 36 IDR mn/yr fixed + 3,370 IDR/m3 (same bill as 3,850/m3 at full volume); at 70% occupancy hotel pays about 4,056 vs 4,355 IDR/m3 for sand and GLS NPV is 64.2 vs -2.2 flat.
Proof path: free feed-water test, then a contract with a year-1 wash-water guarantee measured on site. GLS does not offer pilots or on-site trials.
Year-1 portfolio impact: about 39,000 m3 water/yr, 26,000 kWh/yr, 22.6 tCO2e/yr, 30 IDR mn chemicals/yr, 15 re-bedding events avoided.
Pool chlorine/chloramine benefits are manufacturer claims only; measured after installation.
Style: reply in the same language as the user (English or Bahasa Indonesia). Be concise (under 140 words), plain text, no markdown headings, short bullet lines with "•" are fine. Label team assumptions. When useful, suggest the calculator, payment options or booking a free feed-water test.`;

const MAX_TURNS = 12;      // messages kept from the conversation
const MAX_CHARS = 1200;    // per visitor message

function clean(messages) {
  if (!Array.isArray(messages)) return null;
  const out = messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (out.length && out[0].role !== "user") out.shift();
  return out.length && out[out.length - 1].role === "user" ? out : null;
}

export default async function handler(req, res) {
  if (req.method === "GET") return res.status(200).json({ ok: Boolean(KEY) });
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  if (!KEY) return res.status(503).json({ error: "unavailable" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const messages = clean(body.messages);
  if (!messages) return res.status(400).json({ error: "bad_request" });
  const lang = body.lang === "id" ? "Bahasa Indonesia" : "English";

  const payload = {
    systemInstruction: { parts: [{ text: FACTS + "\n\nThe visitor is reading the site in " + lang + "." }] },
    contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: { maxOutputTokens: 1024, temperature: 0.3 },
  };

  let r;
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("Gemini request failed", err);
    return res.status(502).json({ error: "unavailable" });
  }
  if (!r.ok || !r.body) {
    console.error("Gemini error", r.status, await r.text().catch(() => ""));
    return res.status(r.status === 429 ? 429 : 502).json({ error: r.status === 429 ? "rate_limited" : "unavailable" });
  }

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  const reader = r.body.getReader(), dec = new TextDecoder();
  req.on("close", () => reader.cancel().catch(() => {}));
  let buf = "", wrote = false;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(line.slice(5));
          const parts = ev.candidates?.[0]?.content?.parts || [];
          const text = parts.filter((p) => !p.thought).map((p) => p.text || "").join("");
          if (text) { res.write(text); wrote = true; }
        } catch (e) { /* ignore a partial or non-JSON line */ }
      }
    }
  } catch (err) {
    console.error("Gemini stream failed", err);
  }
  if (!wrote) res.write(body.lang === "id" ? "Maaf, saya tidak bisa menjawab itu sekarang. Silakan hubungi tim GLS." : "Sorry, I can't answer that right now. Please contact the GLS team.");
  res.end();
}
