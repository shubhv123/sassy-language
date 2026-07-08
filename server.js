import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function serveFile(fullPath, res) {
  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);

  const stream = fs.createReadStream(fullPath);
  stream.on('error', () => {
    res.statusCode = 500;
    res.end('Internal Server Error');
  });
  stream.pipe(res);
}

const server = http.createServer((req, res) => {
  // Normalize URL path
  let filePath = req.url;
  if (filePath.endsWith('/')) {
    filePath += 'index.html';
  }
  
  // Resolve absolute path
  let fullPath = path.join(__dirname, filePath);
  
  // Make sure it doesn't escape the workspace folder
  if (!fullPath.startsWith(__dirname)) {
    res.statusCode = 403;
    res.end('Access Denied');
    return;
  }

  // Check if file exists in base workspace directory
  fs.stat(fullPath, (err, stats) => {
    if (!err && stats.isFile()) {
      serveFile(fullPath, res);
      return;
    }

    // Fallback: Check if file exists under the /playground folder
    let fallbackPath = path.join(__dirname, 'playground', filePath);
    fs.stat(fallbackPath, (fallbackErr, fallbackStats) => {
      if (!fallbackErr && fallbackStats.isFile()) {
        serveFile(fallbackPath, res);
        return;
      }

      // Special fallback for root or playground paths
      if (req.url === '/' || req.url === '/playground' || req.url === '/playground/') {
        serveFile(path.join(__dirname, 'playground', 'index.html'), res);
      } else {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/plain');
        res.end('404 Not Found');
      }
    });
  });
});

server.listen(PORT, () => {
  console.log(`Lumina Playground running at http://localhost:${PORT}/`);
});
