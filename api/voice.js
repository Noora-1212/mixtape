// POST /api/voice        upload one voice note (raw audio in the body)  -> { url }
// GET  /api/voice?id=... play it back (supports byte ranges, which Safari needs for audio)
import { save, read } from '../lib/store.js';
import { json, newId, validId } from '../lib/util.js';

const MAX = 3 * 1024 * 1024; // a one-minute voice note is well under this
const TYPES = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/aac': 'aac' };

export async function POST(request) {
  const type = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const ext = TYPES[type];
  if (!ext) return json({ error: 'Only audio uploads are allowed.' }, 415);
  const len = Number(request.headers.get('content-length') || 0);
  if (len > MAX) return json({ error: 'That voice note is too long.' }, 413);
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > MAX) return json({ error: 'That voice note is too long.' }, 413);
  const id = newId(10);
  await save(`voices/${id}.${ext}`, buf, type);
  return json({ url: `/api/voice?id=${id}.${ext}` }, 201);
}

export async function GET(request) {
  const q = new URL(request.url).searchParams.get('id') || '';
  const m = /^([a-z0-9]{6,16})\.(webm|m4a|mp3|ogg|wav|aac)$/.exec(q);
  if (!m || !validId(m[1])) return json({ error: 'Not found' }, 404);
  const f = await read(`voices/${q}`);
  if (!f) return json({ error: 'Not found' }, 404);
  const type = f.type || Object.keys(TYPES).find(k => TYPES[k] === m[2]);
  const size = f.body.length, range = /bytes=(\d*)-(\d*)/.exec(request.headers.get('range') || '');
  const base = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable' };
  if (range) {
    let start = range[1] ? Number(range[1]) : size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : size - 1;
    start = Math.max(0, start); end = Math.min(size - 1, end);
    if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    return new Response(f.body.subarray(start, end + 1), { status: 206, headers: { ...base, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': String(end - start + 1) } });
  }
  return new Response(f.body, { status: 200, headers: { ...base, 'content-length': String(size) } });
}
