import * as cheerio from 'cheerio';
import { getRequiredClients } from '../config/clients.js';

const BASE_URL = 'https://jadikreatif.site';
const MAX_PAGES = 40;
const CHUNK_TARGET_SIZE = 560;
const CHUNK_OVERLAP = 80;
const EMBED_BATCH_SIZE = 20;
const INSERT_BATCH_SIZE = 25;
const MAX_EMBED_RETRIES = 3;

const IGNORED_PATH_PREFIXES = ['/_next/', '/api/', '/unduh/'];
const IGNORED_EXTENSIONS = /\.(png|jpe?g|webp|svg|gif|ico|pdf|zip|css|js|xml|json|woff2?)$/i;

function normalizeInternalPath(href) {
  try {
    const parsed = new URL(href, BASE_URL);
    if (parsed.origin !== BASE_URL) return null;

    const cleanPath = parsed.pathname.replace(/\/+$/, '') || '/';
    if (IGNORED_PATH_PREFIXES.some((prefix) => cleanPath.startsWith(prefix))) {
      return null;
    }
    if (IGNORED_EXTENSIONS.test(cleanPath)) {
      return null;
    }
    return cleanPath;
  } catch {
    return null;
  }
}

function resolveSection(pathname) {
  if (pathname === '/') return 'home';
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  return firstSegment || 'home';
}

function extractPageContent(html) {
  const $ = cheerio.load(html);

  const internalPaths = [];
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href');
    if (!href) return;
    const normalized = normalizeInternalPath(href);
    if (normalized) {
      internalPaths.push(normalized);
    }
  });

  const rawTitle = $('title').first().text().trim();
  const pageTitle = rawTitle.replace(/\s*\|\s*Jadi Kreatif Indonesia$/i, '').trim();

  $('script, style, nav, footer, svg, noscript, iframe').remove();

  const root = $('main').length > 0 ? $('main') : $('body');
  root
    .find(
      'h1, h2, h3, h4, h5, h6, p, li, div, section, article, br, tr, td, th, a, span, button, label, option'
    )
    .each((_, element) => {
      $(element).append(' ');
    });

  const cleanText = root.text().replace(/\s+/g, ' ').trim();

  return {
    pageTitle,
    cleanText,
    internalPaths,
  };
}

export function chunkText(text, pageTitle = '', maxChars = CHUNK_TARGET_SIZE, overlap = CHUNK_OVERLAP) {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  const prefix = pageTitle ? `[${pageTitle}] ` : '';
  const bodyBudget = Math.max(250, maxChars - prefix.length);
  const minBreakIndex = Math.floor(bodyBudget * 0.75);

  const chunks = [];
  let start = 0;

  while (start < normalized.length) {
    if (normalized.length - start <= bodyBudget) {
      const tail = normalized.slice(start).trim();
      if (tail) {
        chunks.push(`${prefix}${tail}`);
      }
      break;
    }

    const windowText = normalized.slice(start, start + bodyBudget);
    let cutOffset = -1;

    for (const separator of ['. ', '! ', '? ', '; ']) {
      const idx = windowText.lastIndexOf(separator);
      if (idx >= minBreakIndex && idx + 1 > cutOffset) {
        cutOffset = idx + 1;
      }
    }

    if (cutOffset === -1) {
      const lastSpace = windowText.lastIndexOf(' ');
      cutOffset = lastSpace >= minBreakIndex ? lastSpace : bodyBudget;
    }

    const end = start + cutOffset;
    const piece = normalized.slice(start, end).trim();
    if (piece) {
      chunks.push(`${prefix}${piece}`);
    }

    let nextStart = end - overlap;
    if (nextStart > start) {
      const spaceAfterOverlap = normalized.indexOf(' ', nextStart);
      if (spaceAfterOverlap !== -1 && spaceAfterOverlap < end) {
        nextStart = spaceAfterOverlap + 1;
      }
    }

    if (nextStart <= start) {
      nextStart = end;
    }
    start = nextStart;
  }

  return chunks;
}

async function scrapeWebsitePages() {
  const visited = new Set();
  const queue = ['/'];
  const pages = [];

  while (queue.length > 0 && visited.size < MAX_PAGES) {
    const pathname = queue.shift();
    if (visited.has(pathname)) continue;
    visited.add(pathname);

    const pageUrl = `${BASE_URL}${pathname === '/' ? '/' : pathname}`;
    const response = await fetch(pageUrl, {
      headers: {
        'User-Agent': 'JadiKreatif-RAG-Sync/1.0',
        Accept: 'text/html',
      },
    });

    if (!response.ok) {
      console.warn(`[ingest] Melewati ${pageUrl} (HTTP ${response.status})`);
      continue;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      continue;
    }

    const html = await response.text();
    const { pageTitle, cleanText, internalPaths } = extractPageContent(html);

    for (const discoveredPath of internalPaths) {
      if (!visited.has(discoveredPath) && !queue.includes(discoveredPath)) {
        queue.push(discoveredPath);
      }
    }

    if (cleanText.length >= 40) {
      pages.push({
        url: pageUrl,
        section: resolveSection(pathname),
        title: pageTitle,
        content: cleanText,
      });
    }
  }

  return pages;
}

function parseRetryDelayMs(error) {
  const message = String(error?.message || '');
  const match = message.match(/retry in ([\d.]+)s/i) || message.match(/"retryDelay":"(\d+)s"/i);
  if (match) {
    return (Math.ceil(Number(match[1])) + 2) * 1000;
  }
  return 62000;
}

async function requestBatchEmbedding(gemini, embeddingModel, batch) {
  for (let attempt = 1; attempt <= MAX_EMBED_RETRIES; attempt += 1) {
    try {
      return await gemini.models.embedContent({
        model: embeddingModel,
        contents: batch,
        config: {
          outputDimensionality: 768,
        },
      });
    } catch (error) {
      const isRateLimited =
        error?.status === 429 ||
        String(error?.message || '').includes('429') ||
        String(error?.message || '').includes('RESOURCE_EXHAUSTED');

      if (!isRateLimited || attempt === MAX_EMBED_RETRIES) {
        throw error;
      }

      const waitMs = parseRetryDelayMs(error);
      console.warn(
        `[ingest] Batas kuota embedding per menit tercapai. Menunggu ${Math.round(
          waitMs / 1000
        )} detik sebelum mencoba ulang (percobaan ${attempt}/${MAX_EMBED_RETRIES})...`
      );
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }

  throw new Error('Gagal membuat embedding setelah batas percobaan ulang tercapai.');
}

async function embedChunksInBatches(gemini, embeddingModel, texts) {
  const allEmbeddings = [];

  for (let i = 0; i < texts.length; i += EMBED_BATCH_SIZE) {
    const batch = texts.slice(i, i + EMBED_BATCH_SIZE);
    const response = await requestBatchEmbedding(gemini, embeddingModel, batch);

    if (!response.embeddings || response.embeddings.length !== batch.length) {
      throw new Error('Respons embedding dari Gemini tidak sesuai dengan jumlah chunk yang dikirim.');
    }

    for (const item of response.embeddings) {
      if (!Array.isArray(item.values) || item.values.length !== 768) {
        throw new Error(
          `Dimensi embedding tidak valid (diterima: ${item.values?.length ?? 0}, dibutuhkan: 768).`
        );
      }
      allEmbeddings.push(item.values);
    }
  }

  return allEmbeddings;
}

export async function syncKnowledgeBase() {
  const { gemini, supabase } = getRequiredClients();
  const embeddingModel = process.env.GEMINI_EMBEDDING_MODEL;

  if (!embeddingModel) {
    throw new Error('Konfigurasi GEMINI_EMBEDDING_MODEL belum diatur pada file .env.');
  }

  console.log(`[ingest] Memulai scraping halaman dari ${BASE_URL}...`);
  const pages = await scrapeWebsitePages();

  if (pages.length === 0) {
    throw new Error('Tidak ada konten halaman yang berhasil diambil dari jadikreatif.site.');
  }

  const chunkItems = [];
  for (const page of pages) {
    const pageChunks = chunkText(page.content, page.title);
    for (const chunkContent of pageChunks) {
      chunkItems.push({
        content: chunkContent,
        metadata: {
          url: page.url,
          section: page.section,
        },
      });
    }
  }

  console.log(
    `[ingest] Berhasil mengumpulkan ${pages.length} halaman menjadi ${chunkItems.length} chunk. Membuat embedding...`
  );

  const embeddings = await embedChunksInBatches(
    gemini,
    embeddingModel,
    chunkItems.map((item) => item.content)
  );

  const documentsToInsert = chunkItems.map((item, index) => ({
    content: item.content,
    metadata: item.metadata,
    embedding: embeddings[index],
  }));

  const { error: deleteError } = await supabase.from('documents').delete().gt('id', 0);
  if (deleteError) {
    throw new Error(`Gagal menghapus data lama di tabel documents: ${deleteError.message}`);
  }

  for (let i = 0; i < documentsToInsert.length; i += INSERT_BATCH_SIZE) {
    const batch = documentsToInsert.slice(i, i + INSERT_BATCH_SIZE);
    let insertError = null;

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      const result = await supabase.from('documents').insert(batch);
      insertError = result.error;
      if (!insertError) break;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    if (insertError) {
      throw new Error(`Gagal menyimpan chunk ke tabel documents: ${insertError.message}`);
    }
  }

  console.log(`[ingest] Sinkronisasi selesai: ${documentsToInsert.length} chunk tersimpan di Supabase.`);

  return {
    totalPages: pages.length,
    totalChunks: documentsToInsert.length,
  };
}
