export const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });

// short, unguessable ids like x7k2p9qa (no look-alike letters)
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
export function newId(n = 8) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, x => ABC[x % ABC.length]).join('');
}
export const validId = id => typeof id === 'string' && /^[a-z0-9]{6,16}$/.test(id);
