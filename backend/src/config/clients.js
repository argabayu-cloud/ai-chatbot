import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });
dotenv.config({ path: path.resolve(__dirname, '../../../.env'), quiet: true });

const geminiApiKey = process.env.GEMINI_API_KEY;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!geminiApiKey || !supabaseUrl || !supabaseKey) {
  console.warn(
    '[clients] Peringatan: GEMINI_API_KEY, SUPABASE_URL, atau SUPABASE_KEY belum diatur di .env.'
  );
}

export const gemini = geminiApiKey ? new GoogleGenAI({ apiKey: geminiApiKey }) : null;

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false },
      })
    : null;

export function getRequiredClients() {
  if (!gemini) {
    throw new Error('Konfigurasi GEMINI_API_KEY belum diatur pada file .env.');
  }
  if (!supabase) {
    throw new Error('Konfigurasi SUPABASE_URL atau SUPABASE_KEY belum diatur pada file .env.');
  }
  return { gemini, supabase };
}
