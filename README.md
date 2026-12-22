# Website GLS AFM online di Vercel (chatbot AI: Gemini)

```
vercel-gls/
├── index.html      ← website
├── about.js        ← isi halaman About (company profile GLS)
├── img/            ← foto plant, proyek, logo klien, logo Bali Mandira
├── vid/            ← video Dryden untuk artikel
├── api/chat.js     ← fungsi server: chatbot "Ask about AFM" mode AI (Google Gemini)
├── api/contact.js  ← fungsi server: form Contact → email MENYALA (Resend)
├── package.json
└── .gitignore
```

Kunci API (Gemini dan Resend) **hanya disimpan di Vercel**, tidak pernah ada di index.html, jadi pengunjung tidak bisa melihatnya. Kalau AI tidak tersedia, chatbot otomatis tetap jalan dengan mode FAQ.

---

## Langkah 1. Buat API key Gemini

1. Buka **https://aistudio.google.com** dan login dengan akun Google.
2. Klik **Get API key → Create API key**, lalu salin key-nya (biasanya diawali `AIza…`).
3. Simpan baik-baik. Jangan ditempel di kode, chat grup, atau GitHub.

Gemini punya kuota gratis dengan batas permintaan per menit dan per hari, dan itu cukup untuk demo. Cek batas terbarunya di AI Studio.

## Langkah 2. Buat API key Resend (untuk form Contact)

1. Buka **https://resend.com** dan daftar **pakai email menyalasampaimenang@gmail.com**. Ini penting: tanpa domain sendiri, Resend hanya bisa mengirim ke email pemilik akun.
2. Buka **API Keys → Create API Key** (Sending access), lalu salin key `re_…`.

## Langkah 3. Upload ke GitHub

1. Buka **https://github.com/new**, beri nama repo `gls-afm-website`, pilih **Private**, lalu klik **Create repository**.
2. Klik link **uploading an existing file**.
3. Ekstrak `vercel-gls.zip`, buka folder `vercel-gls`, pilih **semua isinya** (`index.html`, `about.js`, `package.json`, folder `api`, `img`, `vid`), lalu drag sekaligus ke halaman GitHub. Jangan drag folder `vercel-gls`-nya sendiri. `.gitignore` boleh dilewati.
4. Tunggu upload selesai (videonya ±8 MB), lalu klik **Commit changes**.

## Langkah 4. Deploy di Vercel

1. Buka **https://vercel.com** dan login dengan **Continue with GitHub**.
2. Klik **Add New… → Project**, pilih repo `gls-afm-website`, lalu klik **Import**.
3. Di **Framework Preset** pilih **Other**. Build Command dan Output Directory biarkan kosong.
4. Buka **Environment Variables** dan tambahkan:

   | Name | Value |
   |---|---|
   | `GEMINI_API_KEY` | key `AIza…` dari Langkah 1 |
   | `RESEND_API_KEY` | key `re_…` dari Langkah 2 |
   | `GEMINI_MODEL` (opsional) | default `gemini-3.8-flash`; versi lebih hemat `gemini-3.5-flash-lite` |

5. Klik **Deploy** dan tunggu sekitar 1 menit. Alamat web kamu: `https://gls-afm-website.vercel.app` (atau nama mirip yang diberikan Vercel).

## Langkah 5. Tes

1. Buka `https://<alamat-web>/api/chat`. Kalau benar, muncul `{"ok":true}`. Kalau `{"ok":false}`, berarti `GEMINI_API_KEY` belum terbaca: cek ejaannya lalu **Redeploy**.
2. Buka website, klik **Ask about AFM**, pilih **AI**, lalu tanya, misalnya "Berapa hemat AFM untuk hotel?".
3. Isi form **Contact** dan klik **Send my question**. Email masuk ke menyalasampaimenang@gmail.com dari `onboarding@resend.dev`. Kalau tidak ada di Inbox, cek **Spam** lalu tandai *Not spam*.
4. Buka kalkulator merah dan klik **Print ROI analysis (PDF)**. Di web online, jendela print terbuka; pilih **Save as PDF**.

## Mengubah sesuatu

- **Ganti key atau model:** Vercel → Project → **Settings → Environment Variables**, ubah, lalu **Deployments → ⋯ → Redeploy**. Variabel baru hanya terbaca setelah redeploy.
- **Ubah website:** edit file di GitHub (ikon pensil) atau upload file baru dengan nama sama, lalu Commit. Vercel otomatis deploy ulang.
- **Lihat error:** Vercel → Project → **Logs**. Cari `Gemini error` (key salah, model salah, atau kuota habis) atau `Resend error`.
- **Ganti nama alamat web:** Vercel → Project → **Settings → Domains**.

## Pengaman di `api/chat.js`

- Key dan daftar fakta GLS hanya ada di server.
- Maksimal 12 pesan terakhir dikirim, tiap pesan dipotong di 1.200 karakter, jawaban maksimal ±1.000 token.
- AI diminta hanya memakai fakta case dan tidak mengarang klien, studi kasus, atau sertifikasi.
- Kalau Gemini error atau kuota habis, chatbot memberi pesan singkat dan mode FAQ tetap bisa dipakai.
- Kalau web dibagikan luas, tambahkan rate limit di Vercel (**Firewall → Rate Limiting**, path `/api/chat`).
