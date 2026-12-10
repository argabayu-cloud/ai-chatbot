-- Skema Database JK Assistant (Supabase PostgreSQL + pgvector)
-- Jalankan script ini pada SQL Editor di Dashboard Supabase

-- Aktifkan ekstensi pgvector
create extension if not exists vector;

-- Tabel Knowledge Base Website
create table if not exists documents (
  id bigserial primary key,
  content text not null,
  metadata jsonb not null default '{}'::jsonb, -- {"url": "...", "section": "..."}
  embedding vector(768) not null,
  created_at timestamptz default now()
);

-- Fungsi pencarian vektor Cosine Similarity
create or replace function match_documents (
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    documents.id,
    documents.content,
    documents.metadata,
    1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where 1 - (documents.embedding <=> query_embedding) > match_threshold
  order by documents.embedding <=> query_embedding
  limit match_count;
$$;

-- Tabel Log Evaluasi Skripsi
create table if not exists chat_logs (
  id bigserial primary key,
  question text not null,
  answer text not null,
  top_similarity float,
  matched_chunks int default 0,
  response_time_ms int not null,
  is_fallback boolean default false,
  created_at timestamptz default now()
);
