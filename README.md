# 🤖 AI Chatbot — Embeddable RAG Assistant Widget

Widget asisten percakapan berbasis **Retrieval-Augmented Generation (RAG)** yang mampu mengekstrak konten halaman web secara otomatis, menyimpannya ke dalam *vector database*, dan menjawab pertanyaan pengguna secara akurat berdasarkan konteks situs web.

![Preview Chatbot Widget](./docs/chatbot-preview.png)

---

## 🧠 Cara Kerja Arsitektur (RAG Pipeline)

1. **Web Scraping:** Mengambil dan membersihkan konten teks dari halaman target menggunakan **Cheerio**.
2. **Embedding & Indexing:** Mengubah potongan teks menjadi representasi vektor menggunakan **Gemini API** dan menyimpannya ke **Supabase (`pgvector`)**.
3. **Semantic Retrieval:** Saat pengguna mengirim pertanyaan, sistem mencari potongan konteks paling relevan melalui *vector similarity search*.
4. **Context-Aware Generation:** **Gemini API** menyusun jawaban natural yang terikat pada data hasil *retrieval* sehingga meminimalkan halusinasi.

---

## 🛠️ Tech Stack

- **Frontend Widget:** React, Vite, Tailwind CSS
- **Backend Server:** Node.js (ES Modules), Express.js
- **AI & Embedding:** Google Gemini API (`@google/genai`)
- **Database & Vector Store:** Supabase PostgreSQL + ekstensi `pgvector` (`@supabase/supabase-js`)
- **Web Scraper:** Cheerio

---

## 🚀 Instalasi & Menjalankan Secara Lokal

1. **Clone repositori ini:**
   ```bash
   git clone [https://github.com/argabayu-cloud/ai-chatbot.git](https://github.com/argabayu-cloud/ai-chatbot.git)
   cd ai-chatbot
   ```

2. **Install dependencies (Backend & Frontend):**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables:**
   Buat file `.env` pada direktori proyek dan sesuaikan variabel berikut:
   ```env
   PORT=3000
   GEMINI_API_KEY=your_google_gemini_api_key
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. **Jalankan aplikasi:**
   ```bash
   npm run dev
   ```
