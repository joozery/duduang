import express from 'express';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3007;

// Enable gzip compression for all responses
app.use(compression());

import { createProxyMiddleware } from 'http-proxy-middleware';

// Proxy API requests to backend
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:5008',
  changeOrigin: true,
  // pathRewrite: { '^/api': '/api' }, // keep /api prefix
}));

const distPath = path.join(__dirname, 'dist');

// Serve static assets with caching; keep HTML uncached for fresh routes
app.use(
  express.static(distPath, {
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  }),
);

// SPA fallback - serve index.html for all routes that don't match static files
app.use((req, res, next) => {
  // If request is for a file (has extension), let express.static handle it
  if (req.path.includes('.')) {
    return next();
  }
  // Otherwise serve index.html for SPA routing
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Duduang frontend is running on port ${PORT}`);
});

