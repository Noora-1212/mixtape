// GET /api/tape/<id>  the tape for a gift link
import { loadTape } from '../../lib/tape.js';
import { json } from '../../lib/util.js';

export async function GET(request) {
  const id = new URL(request.url).pathname.split('/').pop();
  const tape = await loadTape(id);
  if (!tape) return json({ error: 'Not found' }, 404, { 'cache-control': 'no-store' });
  return json(tape, 200, { 'cache-control': 'public, max-age=60, s-maxage=86400' });
}
