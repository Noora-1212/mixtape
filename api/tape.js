// POST /api/tape  save a finished tape -> { id }   (the gift link is /t/<id>)
import { cleanTape, saveTape } from '../lib/tape.js';
import { json, newId } from '../lib/util.js';

export async function POST(request) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) return json({ error: 'Send JSON.' }, 415);
  const raw = await request.text();
  if (raw.length > 64 * 1024) return json({ error: 'That tape is too big.' }, 413);
  let body; try { body = JSON.parse(raw); } catch { return json({ error: 'That tape could not be read.' }, 400); }
  const tape = cleanTape(body);
  if (!tape) return json({ error: 'Add at least one track first.' }, 400);
  const id = newId(8);
  await saveTape(id, tape);
  return json({ id }, 201);
}
