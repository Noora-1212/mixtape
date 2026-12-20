// Checks and tidies a tape before it is saved, so only safe, expected data is stored.
import { save, read } from './store.js';
import { validId } from './util.js';

const str = (v, max) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const YT = /^https:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be)\//i;
const SP = /^https:\/\/open\.spotify\.com\//i;
const VOICE = /^\/api\/voice\?id=[a-z0-9]{6,16}\.(?:webm|m4a|mp3|ogg|wav|aac)$/;

function track(t) {
  if (!t || typeof t !== 'object') return null;
  const out = { n: str(t.n, 60) || 'Untitled', k: t.k === 's' ? 's' : 'v', len: Math.max(1, Math.min(3600, Math.round(Number(t.len) || 0))) };
  if (out.k === 'v' && typeof t.url === 'string' && VOICE.test(t.url)) out.url = t.url;
  if (out.k === 's' && typeof t.src === 'string' && (YT.test(t.src) || SP.test(t.src)) && t.src.length < 300) out.src = t.src;
  return out;
}

export function cleanTape(t) {
  if (!t || typeof t !== 'object') return null;
  const preset = Number.isInteger(t.preset) && t.preset >= 0 && t.preset < 12 ? t.preset : 0;
  const side = L => (Array.isArray(L) ? L.slice(0, 40).map(track).filter(Boolean) : []);
  const tape = { preset, title: str(t.title, 40) || 'mixtape', to: str(t.to, 24) || 'you', from: str(t.from, 24) || 'me', note: str(t.note, 400), A: side(t.A), B: side(t.B) };
  if (!tape.A.length && !tape.B.length) return null;
  return tape;
}

export async function saveTape(id, tape) {
  await save(`tapes/${id}.json`, JSON.stringify({ ...tape, created: new Date().toISOString() }), 'application/json');
}

export async function loadTape(id) {
  if (!validId(id)) return null;
  const f = await read(`tapes/${id}.json`);
  if (!f) return null;
  try { const t = JSON.parse(f.body.toString('utf8')); delete t.created; return t; } catch { return null; }
}
