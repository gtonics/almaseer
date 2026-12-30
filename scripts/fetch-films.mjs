/**
 * Copies the stills and films from Pexels to public/films, so that the site does not depend on another website.
 * Every build on Vercel runs it. Copies are kept between builds in .next/cache. By hand: npm run fetch:films
 * It copies 720 and 1080 lines, or every size when NEXT_PUBLIC_OWN_FILMS is 1. A file that cannot be copied keeps coming from Pexels,
 * so this never stops a build.
 */
import { copyFile, mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';

const building = process.argv.includes('--build');
if (building && !process.env.VERCEL) process.exit(0);

const all = process.env.NEXT_PUBLIC_OWN_FILMS === '1';
const lines = [540, 720, 1080, 1440, 2160];
const wanted = all ? lines : [720, 1080];
const largest = 60e6;
const cache = '.next/cache/films';
const source = await readFile('src/components/live/films.ts', 'utf8');
const headers = { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36' };

await mkdir(cache, { recursive: true });
await mkdir('public/films', { recursive: true });
const copies = {};
const missed = [];
let total = 0;

async function copy(name, size, id, url) {
  // The Pexels number is part of the name, so changing a film never shows the old one.
  const kept = `${cache}/${id}-${size}`;
  try {
    let bytes = await stat(kept).then((s) => s.size, () => 0);
    if (!bytes) {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(90000) });
      if (!res.ok) throw new Error(`answered ${res.status}`);
      if (Number(res.headers.get('content-length')) > largest) throw new Error('is too large');
      const data = Buffer.from(await res.arrayBuffer());
      await writeFile(`${kept}.part`, data);
      await rename(`${kept}.part`, kept);
      bytes = data.length;
    }
    await copyFile(kept, `public/films/${name}${size ? `-${size}.mp4` : '.jpg'}`);
    (copies[name] ??= []).push(size);
    total += bytes;
  } catch (error) { missed.push(`${name} ${size || 'still'}: ${error.message}`); }
}

const jobs = [];
for (const [, name, id, still, list] of source.matchAll(/^ {2}(\w+): \{ id: (\d+), still: '([^']+)', files: \[([^\]]+)\]/gm)) {
  const files = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  jobs.push([name, 0, id, `https://images.pexels.com/videos/${id}/${still}.jpeg?auto=compress&cs=tinysrgb&w=3840`]);
  for (const size of wanted.filter((x) => files[lines.indexOf(x)])) jobs.push([name, size, id, `https://videos.pexels.com/video-files/${id}/${files[lines.indexOf(size)]}.mp4`]);
}
for (const [, name, id, still] of source.matchAll(/^ {2}(\w+): \{ id: (\d+), still: '([^']+)' \}/gm)) {
  jobs.push([name, 0, id, `https://images.pexels.com/photos/${id}/${still}.jpeg?auto=compress&cs=tinysrgb&w=3840`]);
}
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await copy(...jobs.shift()); }));
await writeFile('src/components/live/films.local.json', `${JSON.stringify(copies)}\n`);
console.log(`Films: ${Object.values(copies).flat().length} files copied, ${(total / 1e6).toFixed(0)} MB.${missed.length ? ` Still from Pexels:\n  ${missed.join('\n  ')}` : ''}`);
