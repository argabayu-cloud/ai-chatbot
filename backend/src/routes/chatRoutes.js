import { Router } from 'express';
import { supabase } from '../config/clients.js';
import { syncKnowledgeBase } from '../services/ingestService.js';
import { buildWhatsappUrl, generateChatReply } from '../services/ragService.js';

const router = Router();
const MAX_MESSAGE_LENGTH = 1000;

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'jadikreatif-rag-api',
  });
});

router.post('/chat', async (req, res) => {
  const rawMessage = req.body?.message;

  if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return res.status(400).json({
      error: 'Pesan pertanyaan (message) wajib diisi.',
    });
  }

  const cleanMessage = rawMessage.trim();
  if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `Pesan terlalu panjang (maksimal ${MAX_MESSAGE_LENGTH} karakter).`,
    });
  }

  const startedAt = Date.now();

  try {
    const result = await generateChatReply(cleanMessage);
    return res.status(200).json(result);
  } catch (error) {
    console.error('[route:/api/chat]', error.message);

    const fallbackReply =
      'Maaf, layanan asisten sedang mengalami gangguan sementara. Silakan langsung hubungi Admin Jadi Kreatif lewat tombol WhatsApp di bawah atau email ke jadikreatifindonesia@gmail.com ya.';

    let whatsappUrl = '';
    try {
      whatsappUrl = buildWhatsappUrl(cleanMessage);
    } catch {
      whatsappUrl = '';
    }

    if (supabase) {
      await supabase.from('chat_logs').insert({
        question: cleanMessage,
        answer: fallbackReply,
        top_similarity: null,
        matched_chunks: 0,
        response_time_ms: Date.now() - startedAt,
        is_fallback: true,
      });
    }

    const isRateLimited =
      error?.status === 429 ||
      String(error?.message || '').includes('429') ||
      String(error?.message || '').includes('RESOURCE_EXHAUSTED');

    return res.status(isRateLimited ? 429 : 503).json({
      error: 'Gagal memproses pertanyaan saat ini.',
      reply: fallbackReply,
      sources: [],
      suggestWhatsapp: true,
      whatsappUrl,
    });
  }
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
