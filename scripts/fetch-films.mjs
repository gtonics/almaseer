/**
 * Copies the 4K stills and films from Pexels to this site, so visitors load them from you alone.
 * Run once before launch: npm run fetch:films   (needs ffmpeg)
 * Each film is trimmed to the part that plays and compressed at 540, 720, 1080, 1440 and 2160 lines.
 */
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';

const source = await readFile('src/components/live/films.ts', 'utf8');
const pattern = /^ {2}(\w+): \{ id: (\d+), still: '([^']+)', files: \[([^\]]+)\], to: ([\d.]+)/gm;
const sizes = [[540, 29], [720, 28], [1080, 26], [1440, 25], [2160, 24]];
try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch { console.error('ffmpeg was not found. Install it, then run this again.'); process.exit(1); }

const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};

await mkdir('public/films', { recursive: true });
const done = [];
for (const [, name, id, still, list, to] of source.matchAll(pattern)) {
  const raw = `public/films/${name}.raw.mp4`;
  try {
    // The largest file that exists becomes the master for every size.
    let master = 0;
    for (const file of [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]).reverse()) {
      try { await writeFile(raw, await get(`https://videos.pexels.com/video-files/${id}/${file}.mp4`)); master = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=height', '-of', 'csv=p=0', raw]).toString()); break; } catch { /* Try the next size down. */ }
    }
    if (!master) throw new Error('no film file could be downloaded');
    if (master < 2000) console.warn(`${name}: the 4K file was not found, so ${master} lines is the best available.`);
    await writeFile(`public/films/${name}.jpg`, await get(`https://images.pexels.com/videos/${id}/${still}.jpeg?auto=compress&cs=tinysrgb&w=3840`));
    for (const [height, quality] of sizes) {
      const out = `public/films/${name}-${height}.mp4`;
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-t', to, '-i', raw, '-an', '-r', '25', '-vf', `scale=-2:${Math.min(height, master)}:flags=lanczos`, '-c:v', 'libx264',
        '-preset', 'slow', '-crf', String(quality), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
      console.log(`${out}  ${((await stat(out)).size / 1e6).toFixed(1)} MB`);
    }
    done.push(name);
  } catch (error) { console.error(`Could not copy ${name}: ${error.message}. It will keep coming from Pexels.`); }
  await rm(raw, { force: true });
}
for (const [, name, id, still] of source.matchAll(/^ {2}(\w+): \{ id: (\d+), still: '([^']+)' \}/gm)) {
  try { await writeFile(`public/films/${name}.jpg`, await get(`https://images.pexels.com/photos/${id}/${still}.jpeg?auto=compress&cs=tinysrgb&w=3840`)); done.push(name); }
  catch (error) { console.error(`Could not copy ${name}: ${error.message}. It will keep coming from Pexels.`); }
}
await writeFile('src/components/live/films.local.json', `${JSON.stringify(done)}\n`);
console.log(`${done.length} films copied. Commit public/films and films.local.json, then rebuild.`);
