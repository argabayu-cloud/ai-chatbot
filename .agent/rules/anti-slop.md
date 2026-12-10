# Anti-Slop Engineering & Design Rules

## 1. UI & Visual Discipline (Match jadikreatif.site)
- DILARANG menggunakan gradasi warna ungu/indigo/neon khas template AI generik.
- DILARANG menggunakan ikon sparkles (✨) sebagai ikon utama chatbot. Gunakan ikon Maskot JK atau ikon chat geometris minimalis.
- Gunakan palet warna `jadikreatif.site`:
  - Surface/Background: `#FFFFFF` dan `#F8FAFC`
  - Primary Accent: `#1D4ED8` (hover: `#1E40AF`)
  - Text Primary: `#0F172A`, Text Secondary: `#475569`
  - Border: `1px solid #E2E8F0` dengan shadow halus (`shadow-lg`)
- DILARANG membuat elemen UI mati/dekoratif (seperti tombol voice, lampiran file, atau rating bintang) jika tidak terhubung ke backend.
- Pastikan desain widget responsif (tidak menutupi layar penuh di desktop, nyaman di layar HP).

## 2. Clean Code Discipline
- Tulis kode langsung ke inti (straightforward). Hindari over-engineering, nested abstractions, atau file utilitas yang tidak perlu.
- DILARANG membiarkan dead code, unused imports, atau komentar `// TODO`.
- Jangan menyembunyikan error. Tangani error API dengan status HTTP yang jelas dan pesan fallback yang informatif.
- Gunakan penamaan variabel dan fungsi yang deskriptif sesuai domain (contoh: `retrieveContext`, `matchDocuments`, `suggestWhatsapp`).

## 3. Chatbot Output Discipline (System Prompt Guardrail)
- Chatbot harus menjawab seperti admin komunitas di WhatsApp: hangat, to-the-point, dan mudah dibaca di layar kecil.
- DILARANG menggunakan kalimat pembuka robotik seperti "Tentu!", "Halo! Terima kasih telah bertanya...", atau "Berdasarkan data yang saya miliki...". Langsung jawab inti pertanyaan di kalimat pertama.
- Batasi penggunaan emoji maksimal 1 per pesan (atau tanpa emoji sama sekali).