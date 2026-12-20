// The app's page for /, /create and /t/<id> (see vercel.json).
// Fills in the site address and, for a gift link, that tape's link-preview card.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadTape } from '../lib/tape.js';

const PAGE = readFileSync(path.join(process.cwd(), 'app.html'), 'utf8');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function GET(request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  const origin = `${url.protocol}//${url.host}`;
  const tape = id ? await loadTape(id) : null;
  let html = PAGE.replaceAll('https://YOUR-SITE.vercel.app', origin);
  if (tape) {
    const title = `${tape.from} made you a mixtape`;
    const desc = `“${tape.title}” · a tape for ${tape.to}. Tap to unwrap it.`;
    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
      .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
      .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(desc)}`)
      .replace(/(<meta property="og:url" content=")[^"]*/, `$1${origin}/t/${esc(id)}`);
  }
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': id && !tape ? 'no-store' : 'public, max-age=0, s-maxage=3600' } });
}
