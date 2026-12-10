import { Router } from 'express';
import { syncKnowledgeBase } from '../services/ingestService.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'jadikreatif-rag-api',
  });
});

router.post('/sync', async (req, res) => {
  const expectedSyncKey = process.env.SYNC_SECRET_KEY;
  if (!expectedSyncKey) {
    return res.status(500).json({
      error: 'Konfigurasi SYNC_SECRET_KEY belum diatur pada server.',
    });
  }

  const providedKey = req.get('x-sync-key');
  if (!providedKey || providedKey !== expectedSyncKey) {
    return res.status(401).json({
      error: 'Akses ditolak: header x-sync-key tidak valid.',
    });
  }

  try {
    const { totalChunks } = await syncKnowledgeBase();
    return res.status(200).json({
      status: 'synced',
      totalChunks,
    });
  } catch (error) {
    console.error('[route:/api/sync]', error.message);
    return res.status(502).json({
      error: 'Gagal menyinkronkan knowledge base website.',
      detail: error.message,
    });
  }
});

export default router;
