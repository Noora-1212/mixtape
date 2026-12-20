// Storage for tapes and voice notes: Vercel Blob in production.
// LOCAL_STORE=<folder> switches to plain files, for testing on your own computer only.
import { put, get } from '@vercel/blob';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const LOCAL = process.env.LOCAL_STORE;
const ACCESS = ['public', 'private'];

export async function save(pathname, body, contentType) {
  if (LOCAL) {
    const f = path.join(LOCAL, pathname);
    await fs.mkdir(path.dirname(f), { recursive: true });
    await fs.writeFile(f, Buffer.from(body));
    return;
  }
  // works whether the Blob store was created as public or private
  let last;
  for (const access of ACCESS) {
    try { await put(pathname, body, { access, contentType, addRandomSuffix: false }); return; }
    catch (e) { last = e; if (!/access/i.test(String(e && e.message))) throw e; }
  }
  throw last;
}

export async function read(pathname) {
  if (LOCAL) {
    try { return { body: await fs.readFile(path.join(LOCAL, pathname)), type: '' }; } catch { return null; }
  }
  for (const access of ACCESS) {
    try {
      const r = await get(pathname, { access, useCache: false });
      if (r && r.statusCode === 200) {
        return { body: Buffer.from(await new Response(r.stream).arrayBuffer()), type: r.blob.contentType };
      }
      if (r === null) return null;
    } catch (e) { if (!/access/i.test(String(e && e.message))) return null; }
  }
  return null;
}
