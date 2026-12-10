# TASKS.md — Rencana Eksekusi Bertahap

## Fase 1: Setup Backend & Skema Database
- [x] Buat `.env.example` dan konfigurasi `backend/package.json` (`"type": "module"`).
- [x] Instal dependency backend: `express`, `cors`, `dotenv`, `@google/genai`, `@supabase/supabase-js`, `cheerio`.
- [x] Siapkan file SQL migrasi di `backend/supabase/schema.sql` sesuai `ARCHITECTURE.md` (jalankankan di SQL Editor Supabase).
- [x] Buat `backend/src/config/clients.js` untuk inisialisasi client Gemini dan Supabase.
- [x] Buat kerangka `backend/src/app.js` dengan endpoint `GET /api/health` dan uji server berjalan normal.

## Fase 2: Knowledge Base Ingestion (`jadikreatif.site`)
- [x] Buat `backend/src/services/ingestService.js` untuk mengambil konten teks bersih dari `https://jadikreatif.site/` dan halaman internalnya menggunakan `cheerio`.
- [x] Implementasikan fungsi *text chunking* (ukuran ~500 karakter, overlap 80 karakter) disertai metadata (`url`, `section`).
- [x] Buat proses generate embedding via `@google/genai` dan simpan ke tabel `documents` Supabase (hapus data lama sebelum insert ulang agar tidak duplikat).
- [x] Buat `backend/scripts/sync.js` serta endpoint `POST /api/sync` (dengan validasi header `x-sync-key`).
- [x] Jalankan `node scripts/sync.js` dan verifikasi data vektor masuk ke tabel `documents` di Supabase.

## Fase 3: RAG Engine & Pencatatan Evaluasi
- [x] Buat `backend/src/services/ragService.js` yang mengimplementasikan:
  - Embedding pertanyaan pengunjung.
  - Pemanggilan RPC `match_documents` (`threshold: 0.55`, `count: 4`).
  - Generasi jawaban menggunakan Gemini dengan `SYSTEM_INSTRUCTION` anti-slop.
  - Deteksi kondisi *fallback* (`suggestWhatsapp: true` jika hasil retrieval kosong atau keyword kemitraan/sponsor terdeteksi).
  - Penyimpanan metrik ke tabel `chat_logs` (`question`, `answer`, `top_similarity`, `matched_chunks`, `response_time_ms`, `is_fallback`).
- [x] Hubungkan `ragService.js` ke endpoint `POST /api/chat` pada `backend/src/routes/chatRoutes.js`.
- [x] Uji endpoint `/api/chat` dengan 3 skenario: pertanyaan sesuai web, pertanyaan di luar topik (cek *fallback* WA), dan pertanyaan kemitraan.

## Fase 4: Floating Widget UI (Anti-Slop)
- [x] Inisialisasi project React + Vite + Tailwind CSS di folder `widget/`.
- [x] Buat komponen `ChatWidget.jsx` dengan tombol mengambang biru `#1D4ED8` di pojok kanan bawah menggantikan posisi tombol WhatsApp.
- [x] Buat komponen `QuickReplies.jsx` berisi 4 tombol cepat dengan jawaban instan lokal (tanpa memanggil API):
  1. *"Cara gabung jadi anggota?"*
  2. *"Apa saja program Jadi Kreatif?"*
  3. *"Info kolaborasi & kemitraan"*
  4. *"Minta Media Kit resmi"*
- [x] Buat komponen `MessageBubble.jsx` untuk menampilkan balasan AI dan tombol *"Lanjut via WhatsApp"* saat `suggestWhatsapp === true`.
- [x] Pastikan tidak ada elemen dekoratif mati, tidak ada gradasi ungu, dan tampilan responsif di layar mobile maupun desktop.

## Fase 5: Integrasi & Persiapan Pengujian Skripsi
- [x] Konfigurasi build `widget/` agar menghasilkan file bundle siap embed ke `jadikreatif.site`.
- [x] Lakukan pengujian end-to-end dengan 30 pertanyaan uji (20 relevan + 10 di luar topik) dan ekspor hasil tabel `chat_logs` dari Supabase untuk bahan analisis Bab 4.