/**
 * 极简静态文件服务器（零依赖），用于本地预览静态导出的 out/ 目录。
 *
 * 相比 `serve`，它能正确解析名称带点（如 "Next.js"）的目录中的 index.html，
 * 并正确服务客户端导航所需的 RSC 载荷（*.txt）。
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'out');
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function notFound(res) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>404</title></head><body><h1>404 · 页面不存在</h1></body></html>');
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]);
  } catch {
    notFound(res);
    return;
  }

  // 规范化并限制在 ROOT 内，防止目录穿越
  let filePath = path.normalize(path.join(ROOT, pathname));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    notFound(res);
    return;
  }

  // 目录 -> index.html（含名称带点的目录）
  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
  } catch {
    notFound(res);
    return;
  }

  // 404 页回退
  if (!fs.existsSync(filePath) && pathname === '/404.html') {
    filePath = path.join(ROOT, '404', 'index.html');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // 尝试作为目录兜底
      const alt = path.join(filePath, 'index.html');
      if (fs.existsSync(alt)) {
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        res.end(fs.readFileSync(alt));
        return;
      }
      notFound(res);
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Roti 静态站点已启动: http://localhost:${PORT}  (serving ${ROOT})`);
});
