/**
 * Copies published documents from the old WordPress site into public/documents.
 * Run it once BEFORE the new site replaces the old one: npm run migrate:documents
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import yaml from 'js-yaml';

const source = 'content/en/documents';
await mkdir('public/documents', { recursive: true });
let failed = 0;

for (const name of await readdir(source)) {
  const slug = name.replace('.yaml', '');
  const doc = yaml.load(await readFile(`${source}/${name}`, 'utf8'));
  if (!doc.published || !doc.legacyUrl) continue;
  try {
    const res = await fetch(doc.legacyUrl);
    const body = Buffer.from(await res.arrayBuffer());
    if (!res.ok || body.subarray(0, 4).toString() !== '%PDF') throw new Error(`not a PDF (status ${res.status})`);
    await writeFile(`public/documents/${slug}.pdf`, body);
    console.log(`Saved ${slug}.pdf`);
  } catch (error) {
    failed++;
    console.error(`Could not copy ${slug}: ${error.message}`);
  }
}
process.exit(failed ? 1 : 0);
