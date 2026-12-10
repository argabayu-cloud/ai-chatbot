import { syncKnowledgeBase } from '../src/services/ingestService.js';

async function run() {
  const startedAt = Date.now();
  try {
    const result = await syncKnowledgeBase();
    const elapsedSeconds = ((Date.now() - startedAt) / 1000).toFixed(2);
    console.log(
      `[sync] Sukses menyinkronkan ${result.totalPages} halaman (${result.totalChunks} chunk) dalam ${elapsedSeconds} detik.`
    );
    process.exit(0);
  } catch (error) {
    console.error(`[sync] Gagal menjalankan sinkronisasi: ${error.message}`);
    process.exit(1);
  }
}

run();
