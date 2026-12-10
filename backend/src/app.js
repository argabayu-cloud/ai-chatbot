import express from 'express';
import cors from 'cors';
import './config/clients.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const configuredOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [];

app.use(
  cors({
    origin(requestOrigin, callback) {
      if (
        !requestOrigin ||
        requestOrigin === 'null' ||
        configuredOrigins.length === 0 ||
        configuredOrigins.includes('*') ||
        configuredOrigins.includes(requestOrigin) ||
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(requestOrigin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh kebijakan CORS.'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-sync-key'],
  })
);
app.use(express.json({ limit: '100kb' }));

app.use('/api', chatRoutes);

app.use((_req, res) => {
  res.status(404).json({
    error: 'Endpoint tidak ditemukan.',
  });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      error: 'Format JSON pada request body tidak valid.',
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  console.error('[error]', err.message);

  return res.status(statusCode).json({
    error: err.message || 'Terjadi kesalahan pada server internal.',
  });
});

app.listen(PORT, () => {
  console.log(`[server] jadikreatif-rag-api berjalan di http://localhost:${PORT}`);
});

export default app;
