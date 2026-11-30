// Adds a hash-based Content-Security-Policy to dist/index.html after the single-file build.
// It blocks every network request; only the page's own inlined script and styles may run.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const file = new URL('../dist/index.html', import.meta.url);
let html = readFileSync(file, 'utf8');

const hash = (text) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;
const bodies = (tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]).filter((t) => t.trim());

const scripts = bodies('script').map(hash);
const styles = bodies('style').map(hash);
if (!scripts.length || !styles.length) throw new Error('Expected inlined script and style in dist/index.html');
if (/<script[^>]+src=|<link[^>]+stylesheet/i.test(html)) throw new Error('Build still references external files');

const policy = [
  "default-src 'none'",
  `script-src ${scripts.join(' ')}`,
  `style-src ${styles.join(' ')}`,
  'font-src data:',
  'img-src data:',
  "connect-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join('; ');

html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/g, '');
html = html.replace(/<head>/, `<head>\n  <meta http-equiv="Content-Security-Policy" content="${policy}">`);
writeFileSync(file, html);
console.log(`CSP added: ${scripts.length} script hash(es), ${styles.length} style hash(es); ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB total`);
