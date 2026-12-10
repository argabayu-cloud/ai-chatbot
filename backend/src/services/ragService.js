import { getRequiredClients } from '../config/clients.js';

const MATCH_THRESHOLD = 0.55;
const MATCH_COUNT = 4;
const GENERATION_TEMPERATURE = 0.3;

const SYSTEM_INSTRUCTION = `Kamu adalah asisten virtual resmi Jadi Kreatif Indonesia (jadikreatif.site).
Gaya bicaramu ramah, suportif, santai seperti teman belajar, dan menggunakan bahasa Indonesia sehari-hari yang jelas.

Aturan wajib:
1. Jawab HANYA berdasarkan "Konteks Website" yang diberikan. Jangan mengarang jadwal, biaya, atau informasi di luar konteks.
2. Langsung jawab inti pertanyaan di kalimat pertama. DILARANG memakai kalimat pembuka robotik seperti "Tentu!", "Halo!", atau "Berdasarkan konteks yang diberikan...".
3. Buat jawaban ringkas (maksimal 3-4 kalimat atau poin singkat) agar nyaman dibaca di layar ponsel. Gunakan maksimal 1 emoji jika relevan.
4. Jika jawaban tidak tersedia di konteks, atau pengguna ingin membahas kerja sama/sponsor/kemitraan khusus, sampaikan dengan ramah bahwa kamu belum memiliki info detail tersebut dan arahkan untuk klik tombol WhatsApp Admin atau email ke jadikreatifindonesia@gmail.com.`;

const PARTNERSHIP_KEYWORDS =
  /\b(sponsor|sponsorship|kemitraan|mitra|kerja\s*sama|kerjasama|kolaborasi|partnership|media\s*partner|proposal|rate\s*card|mou|paket\s*biaya|negosiasi)\b/i;

const UNANSWERED_REPLY_PATTERN =
  /(belum memiliki info|belum punya info|tidak punya info|belum tersedia|tidak tersedia di|di luar konteks|tombol whatsapp|whatsapp admin|lewat whatsapp|via whatsapp|hubungi admin)/i;

const EMPTY_CONTEXT_FALLBACK_REPLY =
  'Maaf, aku belum punya info detail soal itu di data website Jadi Kreatif Indonesia. Kamu bisa tanya langsung ke Admin lewat tombol WhatsApp di bawah atau kirim email ke jadikreatifindonesia@gmail.com ya.';

export function buildWhatsappUrl(userMessage = '') {
  const rawNumber = process.env.WHATSAPP_NUMBER;
  if (!rawNumber) {
    throw new Error('Konfigurasi WHATSAPP_NUMBER belum diatur pada file .env.');
  }

  const cleanNumber = rawNumber.replace(/\D/g, '');
  const trimmedQuestion = userMessage.trim();
  const text = trimmedQuestion
    ? `Halo Admin Jadi Kreatif, saya ingin bertanya: ${trimmedQuestion}`
    : 'Halo Admin Jadi Kreatif, saya ingin bertanya mengenai Jadi Kreatif Indonesia.';

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
}

function formatSources(matchedDocs) {
  const bestBySection = new Map();

  for (const doc of matchedDocs) {
    const section = doc.metadata?.section || 'general';
    const similarity = Number(Number(doc.similarity).toFixed(4));
    const existing = bestBySection.get(section);

    if (existing === undefined || similarity > existing) {
      bestBySection.set(section, similarity);
    }
  }

  return Array.from(bestBySection.entries()).map(([section, similarity]) => ({
    section,
    similarity,
  }));
}

async function withTransientRetry(operation) {
  try {
    return await operation();
  } catch (error) {
    const msg = String(error?.message || '');
    const isTransient =
      error?.status === 503 ||
      msg.includes('503') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('fetch failed');

    if (!isTransient) {
      throw error;
    }

    await new Promise((resolve) => setTimeout(resolve, 900));
    return operation();
  }
}

async function embedUserQuery(gemini, embeddingModel, queryText) {
  const response = await withTransientRetry(() =>
    gemini.models.embedContent({
      model: embeddingModel,
      contents: queryText,
      config: {
        outputDimensionality: 768,
      },
    })
  );

  const vector = response.embeddings?.[0]?.values;
  if (!Array.isArray(vector) || vector.length !== 768) {
    throw new Error('Gagal menghasilkan vektor embedding 768 dimensi untuk pertanyaan.');
  }

  return vector;
}

async function retrieveContext(supabase, queryEmbedding) {
  const { data, error } = await supabase.rpc('match_documents', {
    query_embedding: queryEmbedding,
    match_threshold: MATCH_THRESHOLD,
    match_count: MATCH_COUNT,
  });

  if (error) {
    throw new Error(`Gagal melakukan pencarian vektor match_documents: ${error.message}`);
  }

  return data || [];
}

async function recordChatLog(supabase, logEntry) {
  const { error } = await supabase.from('chat_logs').insert(logEntry);
  if (error) {
    console.error('[rag] Gagal menyimpan log ke tabel chat_logs:', error.message);
  }
}

export async function generateChatReply(message) {
  const startedAt = Date.now();
  const { gemini, supabase } = getRequiredClients();

  const chatModel = process.env.GEMINI_CHAT_MODEL;
  const embeddingModel = process.env.GEMINI_EMBEDDING_MODEL;

  if (!chatModel || !embeddingModel) {
    throw new Error(
      'Konfigurasi GEMINI_CHAT_MODEL atau GEMINI_EMBEDDING_MODEL belum diatur pada file .env.'
    );
  }

  const cleanQuestion = message.trim();
  const whatsappUrl = buildWhatsappUrl(cleanQuestion);
  const isPartnershipQuery = PARTNERSHIP_KEYWORDS.test(cleanQuestion);

  const queryEmbedding = await embedUserQuery(gemini, embeddingModel, cleanQuestion);
  const matchedDocs = await retrieveContext(supabase, queryEmbedding);

  const matchedChunks = matchedDocs.length;
  const topSimilarity =
    matchedChunks > 0 ? Number(Number(matchedDocs[0].similarity).toFixed(4)) : null;

  let reply = EMPTY_CONTEXT_FALLBACK_REPLY;
  let suggestWhatsapp = isPartnershipQuery || matchedChunks === 0;

  if (matchedChunks > 0) {
    const contextBlock = matchedDocs
      .map(
        (doc, idx) =>
          `[Sumber ${idx + 1} - Section: ${doc.metadata?.section || 'general'} | URL: ${
            doc.metadata?.url || 'https://jadikreatif.site/'
          }]\n${doc.content}`
      )
      .join('\n\n');

    const prompt = `Konteks Website:\n${contextBlock}\n\nPertanyaan Pengunjung:\n${cleanQuestion}`;

    const generationResponse = await withTransientRetry(() =>
      gemini.models.generateContent({
        model: chatModel,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: GENERATION_TEMPERATURE,
        },
      })
    );

    const generatedText = generationResponse.text?.trim();
    if (!generatedText) {
      throw new Error('Model Gemini tidak mengembalikan teks jawaban.');
    }

    reply = generatedText;
    if (UNANSWERED_REPLY_PATTERN.test(reply)) {
      suggestWhatsapp = true;
    }
  }

  const responseTimeMs = Date.now() - startedAt;

  await recordChatLog(supabase, {
    question: cleanQuestion,
    answer: reply,
    top_similarity: topSimilarity,
    matched_chunks: matchedChunks,
    response_time_ms: responseTimeMs,
    is_fallback: suggestWhatsapp,
  });

  return {
    reply,
    sources: formatSources(matchedDocs),
    suggestWhatsapp,
    whatsappUrl,
  };
}
