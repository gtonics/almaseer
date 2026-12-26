import 'server-only';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import type { FilmName } from '@/components/live/films';

/**
 * Stills are recognised by content, so if an editor replaces one, the old film never appears over the new
 * picture. The new picture is shown on its own.
 */
const stills: Record<string, FilmName> = {
  'b18c55d2f6251c4bf661769bcd41c06ee4a45950': 'refinery',
  'b6985eb088071cacfad91db7ad007b3116193c46': 'cranes',
  'f8405230f98e66c3d76fdb141642388a46925477': 'yard',
  'a4ab8f938607aab12cedf5d5822fb40b7806b371': 'welder',
  '566528419c6062cad6ecec08353da7bdc6d130d7': 'towers',
  'a8b3ace46e878e275bd06da90d8d9f321b6428d0': 'laboratory',
  'd107fec0aa3d5a8f4a34a61c7760e0d7acfe8e99': 'aircraft',
  '1257d9b586a46f6ff6c22509c7c081aae90e6e4a': 'windfarm',
  '90c9b197219b82801ac12cd22537146aae76c161': 'ship',
  '9853b6e9c47632731d7b529f5ced78fe672897d1': 'tanker',
  '26331205b5dcc451afa368176798c93505fd12fe': 'river',
  'a1533ba1f4238e2d68b0b32d14fa00784987e371': 'city',
  '53de958a4ce4b6e7f819edf61083c04b1b319346': 'samarra',
  '4d1ed15337d91e94c71c18c08969e35e89a72e97': 'pumpjack',
};

export const filmFor = cache((src?: string | null): FilmName | undefined => {
  if (!src) return undefined;
  try {
    return stills[createHash('sha1').update(readFileSync(path.join(process.cwd(), 'public', src))).digest('hex')];
  } catch {
    return undefined;
  }
});
