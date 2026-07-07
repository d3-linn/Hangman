// Simple static file server using Node.js built-in modules.
// Usage: node server.js [port]

const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || process.argv[2] || 8000;
const root = process.cwd();

const mime = {
  '.html': 'text/html',
  '.htm': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.wasm': 'application/wasm'
};

function send404(res) {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/plain');
  res.end('404 Not Found');
}

const server = http.createServer((req, res) => {
  try {
    let reqPath = decodeURIComponent(new URL(req.url, `http://localhost`).pathname);
    if (reqPath === '/') reqPath = '/index.html';
    const filePath = path.join(root, reqPath);

    // Prevent path traversal
    if (!filePath.startsWith(root)) {
      send404(res);
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err) return send404(res);
      if (stats.isDirectory()) {
        // try index.html
        const index = path.join(filePath, 'index.html');
        fs.stat(index, (ie, istats) => {
          if (ie) return send404(res);
          const ext = path.extname(index).toLowerCase();
          res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
          fs.createReadStream(index).pipe(res);
        });
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
  } catch (e) {
    send404(res);
  }
});

server.listen(port, () => {
  console.log(`Serving ${root} at http://localhost:${port}`);
});
