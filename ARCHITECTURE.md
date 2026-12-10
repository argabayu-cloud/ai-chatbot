# ARCHITECTURE.md — Arsitektur & Kontrak Teknis

## 1. Struktur Direktori Project
```text
jadikreatif-chatbot/
├── AGENTS.md
├── PRD.md
├── ARCHITECTURE.md
├── TASKS.md
├── .env.example
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── clients.js          # Inisialisasi GoogleGenAI & Supabase client
│   │   ├── services/
│   │   │   ├── ingestService.js    # Scraping jadikreatif.site, chunking & upsert vector
│   │   │   └── ragService.js       # Embedding query, RPC match_documents, Gemini generation & logging
│   │   ├── routes/
│   │   │   └── chatRoutes.js       # Route /api/chat, /api/sync, /api/health
│   │   └── app.js                  # Setup Express, CORS & error handler
│   ├── scripts/
│   │   └── sync.js                 # CLI runner untuk menjalankan ingestService secara manual
│   ├── .env
│   └── package.json
└── widget/
    ├── src/
    │   ├── components/
    │   │   ├── ChatWidget.jsx      # Container utama floating button & chat window
    │   │   ├── MessageBubble.jsx   # Komponen bubble pesan & tombol fallback WA
    │   │   └── QuickReplies.jsx    # Tombol pertanyaan cepat & jawaban statis
    │   ├── services/
    │   │   └── chatApi.js          # Fetch wrapper ke backend /api/chat
    │   ├── App.jsx
    │   ├── main.jsx                # Mount ke #jk-chatbot-root
    │   └── index.css               # Tailwind CSS dengan prefix/isolasi container
    ├── index.html
    └── package.json

```
## 2. Skema Database (Supabase PostgreSQL + `pgvector`)

```sql
-- Aktifkan ekstensi pgvector
create extension if not exists vector;

-- Tabel Knowledge Base Website
create table if not exists documents (
  id bigserial primary key,
  content text not null,
  metadata jsonb not null default '{}'::jsonb, -- {"url": "...", "section": "..."}
  embedding vector(768) not null,
  created_at timestamptz default now()
);

-- Fungsi pencarian vektor Cosine Similarity
create or replace function match_documents (
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    documents.id,
    documents.content,
    documents.metadata,
    1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where 1 - (documents.embedding <=> query_embedding) > match_threshold
  order by documents.embedding <=> query_embedding
  limit match_count;
$$;

-- Tabel Log Evaluasi Skripsi
create table if not exists chat_logs (
  id bigserial primary key,
  question text not null,
  answer text not null,
  top_similarity float,
  matched_chunks int default 0,
  response_time_ms int not null,
  is_fallback boolean default false,
  created_at timestamptz default now()
);
```

## 3. Kontrak API Backend

### `GET /api/health`
- **Response `200`:** `{ "status": "ok", "service": "jadikreatif-rag-api" }`

### `POST /api/chat`
- **Request Body:**
  ```json
  {
    "message": "Bedanya Kreatif Insider Program sama Naik Level Series apa?"
  }
  ```
- **Response `200`:**
  ```json
  {
    "reply": "Kreatif Insider Program itu proyek nyata daring selama 1 bulan khusus volunteer dengan pendampingan mentor. Kalau Naik Level Series adalah event seminar, webinar, dan workshop gratis yang terbuka untuk umum.",
    "sources": [
      { "section": "programs", "similarity": 0.8124 }
    ],
    "suggestWhatsapp": false,
    "whatsappUrl": "https://wa.me/628XXXXXXXXXX?text=Halo%20Admin%20Jadi%20Kreatif..."
  }
  ```

### `POST /api/sync`
- **Headers:** `x-sync-key: <SYNC_SECRET_KEY>`
- **Response `200`:** `{ "status": "synced", "totalChunks": 18 }`

## 4. Konfigurasi RAG & System Instruction
- **Sumber URL Scraping:** `[https://jadikreatif.site/](https://jadikreatif.site/)` (dan sub-halaman pada navigasi utama seperti `/about`, `/programs`, `/news`, `/partners`, `/contact`).
- **Chunking:** 400–600 karakter per potongan teks dengan *overlap* 80 karakter agar konteks kalimat tidak terpotong.
- **Parameter Retrieval:** `match_threshold = 0.55`, `match_count = 4`.
- **Parameter Generasi:** `temperature = 0.3`.
- **System Instruction Wajib:**
  ```text
  Kamu adalah asisten virtual resmi Jadi Kreatif Indonesia (jadikreatif.site).
  Gaya bicaramu ramah, suportif, santai seperti teman belajar, dan menggunakan bahasa Indonesia sehari-hari yang jelas.

  Aturan wajib:
  1. Jawab HANYA berdasarkan "Konteks Website" yang diberikan. Jangan mengarang jadwal, biaya, atau informasi di luar konteks.
  2. Langsung jawab inti pertanyaan di kalimat pertama. DILARANG memakai kalimat pembuka robotik seperti "Tentu!", "Halo!", atau "Berdasarkan konteks yang diberikan...".
  3. Buat jawaban ringkas (maksimal 3-4 kalimat atau poin singkat) agar nyaman dibaca di layar ponsel. Gunakan maksimal 1 emoji jika relevan.
  4. Jika jawaban tidak tersedia di konteks, atau pengguna ingin membahas kerja sama/sponsor/kemitraan khusus, sampaikan dengan ramah bahwa kamu belum memiliki info detail tersebut dan arahkan untuk klik tombol WhatsApp Admin atau email ke jadikreatifindonesia@gmail.com.
  ```

## 5. Isolasi CSS Widget Frontend
- Aplikasi React di-mount ke `<div id="jk-chatbot-root"></div>`.
- Styling Tailwind dibatasi di dalam `#jk-chatbot-root` dan menggunakan *fixed positioning* (`bottom-5 right-5 z-50`) agar tidak mengubah tata letak halaman `jadikreatif.site`.