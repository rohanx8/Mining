// A small read-only web server for the tests: the page reads its studies from studies/ and its reference workbook from reference/
// beside it, which a browser will not do for a page opened as a file. Usage: node tools/serve.js [folder] [port] (default: this repository, a free port).
// In a test: const { serve } = require('./serve'); const srv = await serve(folder); ... page.goto(srv.url + 'index.html') ... await srv.close();
'use strict';
const http = require('http'); const fs = require('fs'); const path = require('path');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.csv': 'text/csv; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.md': 'text/plain; charset=utf-8', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
function serve(root, port = 0) {
  const base = path.resolve(root);
  const server = http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    let p = '/';
    try { p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (e) { res.writeHead(400); res.end(); return; }
    const file = path.resolve(base, `.${p.endsWith('/') ? `${p}index.html` : p}`);
    if (file !== base && !file.startsWith(base + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : buf);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((r) => server.close(() => r())) }));
  });
}
module.exports = { serve };
if (require.main === module) {
  serve(process.argv[2] || path.resolve(__dirname, '..'), Number(process.argv[3] || 0)).then((s) => console.log(`serving on ${s.url} (Ctrl+C stops)`));
}
