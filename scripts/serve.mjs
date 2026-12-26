// Serves a site folder on this computer only, with the byte ranges that video needs to seek (python's server has none).
//   node serve.mjs <folder> [port]
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2' };

export async function serve(folder, port = 0) {
  const root = path.resolve(folder);
  const server = createServer((q, s) => {
    let file;
    try { file = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { s.writeHead(400).end(); return; }
    if (file !== root && !file.startsWith(root + path.sep)) { s.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file) && existsSync(file + '.html')) file += '.html';
    if (!existsSync(file)) { s.writeHead(404).end('Not found'); return; }
    if (!['GET', 'HEAD'].includes(q.method)) { s.writeHead(405).end('This local copy takes no forms'); return; }
    const size = statSync(file).size, r = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), from = r ? Number(r[1]) : 0, to = r && r[2] ? Math.min(Number(r[2]), size - 1) : size - 1;
    if (from > to && size) { s.writeHead(416, { 'content-range': `bytes */${size}` }).end(); return; }
    s.writeHead(r ? 206 : 200, { 'content-type': types[path.extname(file).slice(1).toLowerCase()] || 'application/octet-stream', 'content-length': size ? to - from + 1 : 0, 'accept-ranges': 'bytes', 'cache-control': 'no-store', ...(r && { 'content-range': `bytes ${from}-${to}/${size}` }) });
    if (q.method === 'HEAD' || !size) s.end(); else createReadStream(file, { start: from, end: to }).on('error', () => s.end()).pipe(s);
  });
  await new Promise((ok, bad) => { server.on('error', bad); server.listen(port, '127.0.0.1', ok); });
  return { server, base: `http://127.0.0.1:${server.address().port}/` };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log('Serving ' + (await serve(process.argv[2] || '.', Number(process.argv[3] || 0))).base);
