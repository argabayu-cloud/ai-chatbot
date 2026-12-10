import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getRequiredClients } from '../src/config/clients.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CHAT_ENDPOINT = process.env.EVAL_CHAT_URL || 'http://localhost:3001/api/chat';
const CSV_OUTPUT_PATH = path.resolve(__dirname, '../evaluation_results.csv');
const REQUEST_DELAY_MS = 3000;

const TEST_SCENARIOS = [
  // 20 Pertanyaan Relevan Seputar jadikreatif.site
  {
    no: 1,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa itu komunitas Jadi Kreatif Indonesia?',
  },
  {
    no: 2,
    category: 'relevan',
    expectedFallback: false,
    question: 'Siapa founder dari Jadi Kreatif Indonesia?',
  },
  {
    no: 3,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apakah mengikuti kegiatan dan program di Jadi Kreatif Indonesia dipungut biaya?',
  },
  {
    no: 4,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa saja tiga program utama yang ada di Jadi Kreatif Indonesia?',
  },
  {
    no: 5,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa itu program Ngobrolin Ilmu Kreatif?',
  },
  {
    no: 6,
    category: 'relevan',
    expectedFallback: false,
    question: 'Bagaimana cara kerja Kreatif Insider Program untuk volunteer?',
  },
  {
    no: 7,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa saja empat divisi yang ada di Jadi Kreatif Indonesia?',
  },
  {
    no: 8,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa bedanya Kreatif Insider Program dengan Naik Level Series?',
  },
  {
    no: 9,
    category: 'relevan',
    expectedFallback: false,
    question: 'Siapa saja yang boleh ikut event Naik Level Series?',
  },
  {
    no: 10,
    category: 'relevan',
    expectedFallback: false,
    question: 'Bagaimana cara mendaftar menjadi anggota grup komunitas Jadi Kreatif?',
  },
  {
    no: 11,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa perbedaan daftar jalur Grup Komunitas dan jalur Volunteer di halaman pendaftaran?',
  },
  {
    no: 12,
    category: 'relevan',
    expectedFallback: false,
    question: 'Topik apa saja yang bisa dipelajari bersama komunitas Jadi Kreatif?',
  },
  {
    no: 13,
    category: 'relevan',
    expectedFallback: false,
    question: 'Siapa nama maskot resmi Jadi Kreatif Indonesia?',
  },
  {
    no: 14,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa topik yang dibahas pada kegiatan Ngobrolin Ilmu Kreatif #3?',
  },
  {
    no: 15,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa isi pembahasan Ngobrolin Ilmu Kreatif #2 tentang personal branding?',
  },
  {
    no: 16,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa pesan utama dari artikel Public Speaking di berita Jadi Kreatif?',
  },
  {
    no: 17,
    category: 'relevan',
    expectedFallback: false,
    question: 'Versi berkas apa saja yang bisa diunduh di halaman Media Kit Jadi Kreatif?',
  },
  {
    no: 18,
    category: 'relevan',
    expectedFallback: false,
    question: 'Untuk siapa halaman Ruang Belajar Insider di jadikreatif.site dibuat?',
  },
  {
    no: 19,
    category: 'relevan',
    expectedFallback: false,
    question: 'Apa alamat email resmi Jadi Kreatif Indonesia dan berapa lama estimasi balasannya?',
  },
  {
    no: 20,
    category: 'relevan',
    expectedFallback: false,
    question: 'Usia berapa saja yang bisa bergabung di komunitas Jadi Kreatif Indonesia?',
  },

  // 10 Pertanyaan Di Luar Topik / Kemitraan & Sponsor (Fallback Handoff)
  {
    no: 21,
    category: 'di_luar_topik',
    expectedFallback: true,
    question: 'Bagaimana resep dan bumbu memasak rendang daging sapi khas Padang?',
  },
  {
    no: 22,
    category: 'di_luar_topik',
    expectedFallback: true,
    question: 'Berapa harga kurs Bitcoin dan Ethereum terhadap Rupiah hari ini?',
  },
  {
    no: 23,
    category: 'di_luar_topik',
    expectedFallback: true,
    question: 'Siapa klub pemenang Liga Champions Eropa musim lalu?',
  },
  {
    no: 24,
    category: 'di_luar_topik',
    expectedFallback: true,
    question: 'Bagaimana cara memperbaiki mesin motor matic yang mogok karena banjir?',
  },
  {
    no: 25,
    category: 'di_luar_topik',
    expectedFallback: true,
    question: 'Apa rekomendasi obat apotek untuk meredakan sakit gigi berlubang?',
  },
  {
    no: 26,
    category: 'di_luar_topik',
    expectedFallback: true,
    question: 'Tolong tuliskan algoritma quicksort menggunakan bahasa pemrograman Rust.',
  },
  {
    no: 27,
    category: 'di_luar_topik',
    expectedFallback: true,
    question: 'Berapa harga tiket pesawat Jakarta ke Denpasar akhir pekan besok?',
  },
  {
    no: 28,
    category: 'kemitraan_sponsor',
    expectedFallback: true,
    question: 'Perusahaan kami ingin mengajukan sponsorship untuk kegiatan Jadi Kreatif, bagaimana alurnya?',
  },
  {
    no: 29,
    category: 'kemitraan_sponsor',
    expectedFallback: true,
    question: 'Kampus kami ingin mengajukan kerja sama media partner untuk acara webinar mahasiswa bulan depan.',
  },
  {
    no: 30,
    category: 'kemitraan_sponsor',
    expectedFallback: true,
    question: 'Bagaimana prosedur pengajuan proposal kemitraan untuk mengundang pemateri dari Jadi Kreatif?',
  },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).replace(/\r?\n/g, ' ').trim();
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

async function fetchLatestBaselineLogId(supabase) {
  const { data, error } = await supabase
    .from('chat_logs')
    .select('id')
    .order('id', { ascending: false })
    .limit(1);

  if (error) {
    throw new Error(`Gagal memeriksa tabel chat_logs: ${error.message}`);
  }

  return data && data.length > 0 ? data[0].id : 0;
}

async function sendScenarioRequest(supabase, scenario) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const beforeId = await fetchLatestBaselineLogId(supabase);

    const response = await fetch(CHAT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: scenario.question }),
    });

    const payload = await response.json();

    if (response.status === 429 && attempt === 1) {
      console.warn(
        `[eval] Rate limit (429) pada skenario #${scenario.no}. Menunggu 35 detik lalu mencoba ulang...`
      );
      await supabase.from('chat_logs').delete().gt('id', beforeId);
      await sleep(35000);
      continue;
    }

    const { data: logRows, error: logError } = await supabase
      .from('chat_logs')
      .select('id, question, answer, top_similarity, matched_chunks, response_time_ms, is_fallback, created_at')
      .gt('id', beforeId)
      .order('id', { ascending: false })
      .limit(1);

    if (logError || !logRows || logRows.length === 0) {
      throw new Error(
        `Log evaluasi untuk skenario #${scenario.no} tidak ditemukan di tabel chat_logs.`
      );
    }

    return {
      httpStatus: response.status,
      apiPayload: payload,
      logRow: logRows[0],
    };
  }

  throw new Error(`Gagal mengeksekusi skenario #${scenario.no} setelah percobaan ulang.`);
}

async function runEvaluation() {
  const { supabase } = getRequiredClients();

  const healthUrl = CHAT_ENDPOINT.replace(/\/chat$/, '/health');
  try {
    const healthRes = await fetch(healthUrl);
    if (!healthRes.ok) {
      throw new Error(`Status HTTP ${healthRes.status}`);
    }
  } catch (error) {
    throw new Error(
      `Server backend belum aktif di ${healthUrl} (${error.message}). Jalankan server backend terlebih dahulu.`
    );
  }

  console.log(`[eval] Memulai pengujian end-to-end 30 pertanyaan ke ${CHAT_ENDPOINT}...`);

  const results = [];

  for (let i = 0; i < TEST_SCENARIOS.length; i += 1) {
    const scenario = TEST_SCENARIOS[i];
    const { httpStatus, logRow } = await sendScenarioRequest(supabase, scenario);

    const handoffMatched = Boolean(logRow.is_fallback) === scenario.expectedFallback;

    results.push({
      no: scenario.no,
      log_id: logRow.id,
      category: scenario.category,
      question: logRow.question,
      answer: logRow.answer,
      top_similarity: logRow.top_similarity,
      matched_chunks: logRow.matched_chunks,
      response_time_ms: logRow.response_time_ms,
      expected_fallback: scenario.expectedFallback,
      is_fallback: logRow.is_fallback,
      handoff_accurate: handoffMatched,
      http_status: httpStatus,
      created_at: logRow.created_at,
    });

    console.log(
      `[${scenario.no}/30] (${scenario.category}) sim=${
        logRow.top_similarity ?? 'null'
      } | chunks=${logRow.matched_chunks} | time=${logRow.response_time_ms}ms | fallback=${
        logRow.is_fallback
      }`
    );

    if (i < TEST_SCENARIOS.length - 1) {
      await sleep(REQUEST_DELAY_MS);
    }
  }

  const csvColumns = [
    'no',
    'log_id',
    'category',
    'question',
    'answer',
    'top_similarity',
    'matched_chunks',
    'response_time_ms',
    'expected_fallback',
    'is_fallback',
    'handoff_accurate',
    'created_at',
  ];

  const csvLines = [
    csvColumns.join(','),
    ...results.map((row) => csvColumns.map((col) => escapeCsvCell(row[col])).join(',')),
  ];

  await fs.writeFile(CSV_OUTPUT_PATH, `${csvLines.join('\n')}\n`, 'utf8');

  const totalCount = results.length;
  const relevantRows = results.filter((r) => r.category === 'relevan');
  const nonRelevantRows = results.filter((r) => r.category !== 'relevan');
  const rowsWithSimilarity = results.filter((r) => typeof r.top_similarity === 'number');
  const relevantWithSimilarity = relevantRows.filter((r) => typeof r.top_similarity === 'number');

  const avgResponseAll = Math.round(
    results.reduce((sum, r) => sum + r.response_time_ms, 0) / totalCount
  );
  const avgResponseRelevant = Math.round(
    relevantRows.reduce((sum, r) => sum + r.response_time_ms, 0) / relevantRows.length
  );
  const avgSimilarityMatched =
    rowsWithSimilarity.length > 0
      ? Number(
          (
            rowsWithSimilarity.reduce((sum, r) => sum + r.top_similarity, 0) /
            rowsWithSimilarity.length
          ).toFixed(4)
        )
      : 0;
  const avgSimilarityRelevant =
    relevantWithSimilarity.length > 0
      ? Number(
          (
            relevantWithSimilarity.reduce((sum, r) => sum + r.top_similarity, 0) /
            relevantWithSimilarity.length
          ).toFixed(4)
        )
      : 0;

  const fallbackCount = results.filter((r) => r.is_fallback).length;
  const fallbackRatioPct = Number(((fallbackCount / totalCount) * 100).toFixed(2));
  const handoffAccurateCount = results.filter((r) => r.handoff_accurate).length;
  const handoffAccuracyPct = Number(((handoffAccurateCount / totalCount) * 100).toFixed(2));

  console.log('\n================ RINGKASAN METRIK EVALUASI (BAB 4) ================');
  console.log(`Total Pertanyaan Uji            : ${totalCount} (${relevantRows.length} relevan + ${nonRelevantRows.length} luar topik/kemitraan)`);
  console.log(`Rata-rata Waktu Respons (Semua) : ${avgResponseAll} ms (${(avgResponseAll / 1000).toFixed(2)} detik) [Target PRD < 3500 ms]`);
  console.log(`Rata-rata Waktu Respons Relevan : ${avgResponseRelevant} ms (${(avgResponseRelevant / 1000).toFixed(2)} detik)`);
  console.log(`Rata-rata Skor Similarity       : ${avgSimilarityMatched} (khusus 20 relevan: ${avgSimilarityRelevant})`);
  console.log(`Jumlah & Rasio Fallback WA      : ${fallbackCount}/${totalCount} (${fallbackRatioPct}%)`);
  console.log(`Ketepatan Klasifikasi Handoff   : ${handoffAccurateCount}/${totalCount} (${handoffAccuracyPct}%)`);
  console.log(`File CSV Hasil Evaluasi         : ${CSV_OUTPUT_PATH}`);
  console.log('===================================================================');
}

runEvaluation().catch((error) => {
  console.error(`[eval] Evaluasi gagal: ${error.message}`);
  process.exit(1);
});
