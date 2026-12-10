# AGENTS.md — Panduan Eksekusi Agent Antigravity

## Konteks Proyek
Proyek ini adalah sistem **AI Chatbot berbasis RAG (Retrieval-Augmented Generation)** untuk website komunitas **Jadi Kreatif Indonesia (`https://jadikreatif.site/`)** yang berfungsi menggantikan tombol statis "Tanya via WhatsApp". Proyek ini dibuat sebagai syarat kelulusan kuliah (skripsi/tugas akhir), sehingga kode harus bersih, terstruktur, dan memiliki pencatatan metrik evaluasi.

## Tech Stack Terkunci (DILARANG MENGGANTI)
- **Runtime & Backend:** Node.js (ES Modules `"type": "module"`), Express.js
- **AI SDK:** `@google/genai` (DILARANG keras menggunakan `@google/generative-ai` versi lama)
- **Database & Vector Store:** Supabase (`@supabase/supabase-js` + ekstensi `pgvector`)
- **Web Scraper:** `cheerio`
- **Frontend Widget:** React + Vite + Tailwind CSS

## Aturan Eksekusi & Anti-Slop
1. **Baca Dokumen Rujukan:** Selalu periksa `PRD.md`, `ARCHITECTURE.md`, dan `TASKS.md` sebelum menulis atau mengubah kode.
2. **Eksekusi Bertahap:** Kerjakan hanya fase yang diminta pada `TASKS.md`. Jangan melompat ke fase berikutnya tanpa instruksi.
3. **Larangan Package Liar:** Dilarang menginstal dependency npm tambahan tanpa meminta izin terlebih dahulu.
4. **Konfigurasi Dinamis:** Nama model Gemini (`GEMINI_CHAT_MODEL`, `GEMINI_EMBEDDING_MODEL`) dan nomor WhatsApp (`WHATSAPP_NUMBER`) wajib dibaca dari `.env`, tidak boleh di-hardcode.
5. **Anti-Slop Kode:**
   - Tulis fungsi yang lurus ke inti (*straightforward*), hindari abstraksi berlebihan atau *design pattern* rumit yang tidak perlu.
   - Dilarang meninggalkan komentar `// TODO`, kode mati (*dead code*), atau data *dummy* tersembunyi.
   - Tangani setiap *error* API dengan status HTTP yang tepat dan pesan fallback yang jelas.
6. **Anti-Slop UI (Selaras dengan `jadikreatif.site`):**
   - DILARANG memakai gradasi warna ungu/neon atau ikon *sparkles* (`✨`).
   - Gunakan palet warna bersih: latar `#FFFFFF` / `#F8FAFC`, aksen utama biru `#1D4ED8` (hover `#1E40AF`), teks `#0F172A`, border `#E2E8F0`.
   - Dilarang membuat tombol UI dekoratif yang tidak berfungsi (seperti ikon mikrofon, lampiran file, atau emoji picker).
7. **Anti-Slop Persona Chatbot:**
   - Gaya bahasa chatbot seperti admin komunitas di WhatsApp: ramah, suportif, santai, dan langsung menjawab inti di kalimat pertama.
   - Dilarang memulai jawaban dengan kalimat klise AI seperti *"Tentu!"*, *"Halo! Terima kasih telah bertanya..."*, atau *"Berdasarkan konteks yang diberikan..."*.