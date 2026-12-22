// Vercel serverless function: POST /api/contact
// Sends the website's "Send my question" form to the team inbox through Resend (https://resend.com).
// Environment variables (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY  required, from resend.com → API Keys
//   CONTACT_TO      optional, inbox that receives the form (default below)
//   CONTACT_FROM    optional, sender; keep the default until you verify your own domain in Resend

const TO = process.env.CONTACT_TO || "menyalasampaimenang@gmail.com";
const FROM = process.env.CONTACT_FROM || "GLS AFM Website <onboarding@resend.dev>";

const cut = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: "unavailable" });

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // hidden honeypot field: bots fill it, people don't

  const f = {
    name: cut(b.name, 120),
    company: cut(b.company, 160),
    email: cut(b.email, 200),
    sector: cut(b.sector, 80),
    volume: cut(b.volume, 40),
    message: cut(b.message, 4000),
    lang: b.lang === "id" ? "ID" : "EN",
  };
  if (!f.name || !f.company || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return res.status(400).json({ error: "bad_request" });

  const text = [
    "New question from the GLS AFM website",
    "",
    `Name:      ${f.name}`,
    `Company:   ${f.company}`,
    `Email:     ${f.email}`,
    `Industry:  ${f.sector || "-"}`,
    `Water/yr:  ${f.volume || "-"} m³`,
    `Language:  ${f.lang}`,
    "",
    "Question:",
    f.message || "(no message)",
    "",
    "Reply to this email to answer the visitor directly.",
  ].join("\n");

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: f.email,
        subject: `[GLS website] ${f.company} (${f.sector || "enquiry"}) – ${f.name}`,
        text,
      }),
    });
    if (!r.ok) {
      console.error("Resend error", r.status, await r.text());
      return res.status(502).json({ error: "send_failed" });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Resend request failed", err);
    return res.status(502).json({ error: "send_failed" });
  }
}
