# PRD.md — Product Requirements Document
**Nama Produk:** JK Assistant (AI Chatbot `jadikreatif.site`)  
**Versi:** 1.0  

## 1. Latar Belakang & Tujuan
Website `https://jadikreatif.site/` saat ini hanya menyediakan tombol mengambang *"Tanya via WhatsApp"* untuk pengunjung yang membutuhkan informasi lebih lanjut. Sistem ini bertujuan menggantikan tombol tersebut dengan **Floating AI Chatbot** yang mampu menjawab pertanyaan seputar profil, program, berita, dan cara bergabung secara instan 24/7 berbasis konten asli website, sekaligus menyediakan jalur eskalasi (*handoff*) ke WhatsApp jika pertanyaan berada di luar cakupan data.

## 2. Target Pengguna
1. **Calon Anggota & Volunteer:** Ingin tahu cara daftar komunitas dan alur *Kreatif Insider Program*.
2. **Peserta Umum:** Mencari jadwal/info *Ngobrolin Ilmu Kreatif* dan *Naik Level Series*.
3. **Sponsor & Instansi:** Mencari informasi paket kemitraan dan pengajuan kolaborasi.
4. **Media:** Membutuhkan akses *Media Kit* dan kontak liputan resmi.

## 3. Fitur Utama (In-Scope)
- **F1 — Floating Chat Widget:** Tombol mengambang di pojok kanan bawah menggantikan tombol WhatsApp lama, membuka jendela chat responsif (desktop & mobile) dengan identitas visual Jadi Kreatif Indonesia.
- **F2 — Hybrid Response Engine:**
  - *Quick Replies Statis:* 4 tombol pertanyaan cepat saat chat dibuka dengan jawaban instan tanpa memanggil API LLM.
  - *Free-Text RAG Chat:* Menjawab pertanyaan bebas pengunjung menggunakan pencarian vektor (`pgvector`) pada konten `jadikreatif.site` + generasi jawaban oleh Gemini API.
- **F3 — Smart WhatsApp Handoff:** Menampilkan tombol *"Lanjut Chat via WhatsApp"* secara otomatis apabila skor kemiripan konteks rendah (`< 0.55`), terjadi error API, atau pengguna menanyakan negosiasi kemitraan.
- **F4 — Knowledge Base Sync (`POST /api/sync`):** Endpoint terproteksi (`x-sync-key`) dan script CLI untuk melakukan *scraping* halaman `jadikreatif.site`, memecah teks (*chunking*), membuat *embedding*, dan memperbarui tabel `documents` di Supabase.
- **F5 — Evaluation Metrics Logging:** Menyimpan log pertanyaan, skor *similarity* tertinggi, waktu respons (*latency* ms), dan status *fallback* ke tabel `chat_logs` untuk kebutuhan analisis pengujian skripsi.

## 4. Batasan Sistem (Out-of-Scope — Dilarang Dibuat)
- Sistem registrasi, login, atau profil pengguna pengunjung.
- Penyimpanan riwayat percakapan jangka panjang lintas sesi (*persistent user history*).
- Halaman *Admin Dashboard* berbasis web (sinkronisasi data cukup via script CLI atau endpoint `POST /api/sync`).
- Fitur input suara (*voice-to-text*), unggah dokumen/gambar oleh user, atau integrasi *payment gateway*.

## 5. Kriteria Keberhasilan (Evaluasi Skripsi)
- Chatbot hanya menjawab berdasarkan data `jadikreatif.site` dan menolak halus pertanyaan di luar topik (tidak berhalusinasi).
- Waktu respons rata-rata endpoint `/api/chat` di bawah 3,5 detik.
- Seluruh interaksi tercatat rapi di `chat_logs` sehingga dapat dievaluasi akurasinya.