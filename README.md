# GLS-ACEwithAFM2
#ACEwithAFM marketing model website

Website PT Gapura Liqua Solutions (GLS) untuk Activated Filter Media (AFM), dibuat oleh Team MENYALA untuk IChEC 2027.

## Isi
- Halaman: Home, AFM, Industries, Services, Calculators, ROI calculator, Proof, Sustainability, About, Articles, Case studies, Contact (EN/ID)
- Chatbot "Ask about AFM": FAQ + AI (Google Gemini)
- Form Contact → email tim lewat Resend
- Cetak ROI analysis (PDF)

## Struktur
```
index.html      website
about.js        halaman About (company profile GLS)
img/            foto dan logo
vid/            video artikel
api/chat.js     chatbot AI (Gemini)
api/contact.js  kirim form Contact (Resend)
package.json
```

## Deploy (Vercel)
1. Import repo ini di vercel.com → Add New → Project. Framework Preset: **Other**.
2. Isi Environment Variables:
   - `GEMINI_API_KEY` = key dari aistudio.google.com
   - `RESEND_API_KEY` = key dari resend.com (akun menyalasampaimenang@gmail.com)
   - `GEMINI_MODEL` (opsional) = `gemini-3.8-flash` atau `gemini-3.5-flash-lite`
3. Klik **Deploy**. Setelah mengubah variabel, klik **Redeploy**.

## Cek
- `/api/chat` → `{"ok":true}` berarti AI siap.
- Error ada di Vercel → Logs (`Gemini error` / `Resend error`).

API key hanya disimpan di Vercel, tidak pernah di kode.
