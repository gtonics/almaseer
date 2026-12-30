import local from './films.local.json';

type Film = {
  /** Pexels video number. The film's page is https://www.pexels.com/video/<id>/ */
  id: number;
  still: string;
  /** File names at 540, 720, 1080, 1440 and 2160 lines, as far as the film goes. */
  files: readonly string[];
  /** Seconds that play before the loop. */
  to: number;
  /** Playing speed, for a short film with a fast camera move. */
  rate?: number;
};

/** Real footage, 4K except where a film lists fewer sizes, under the Pexels licence: free for commercial use, credit optional. See docs/FOOTAGE.md. */
export const films = {
  refinery: { id: 10386895, still: 'business-chemical-energy-fuel-10386895', files: ['10386895-sd_960_540_30fps', '10386895-hd_1280_720_30fps', '10386895-hd_1920_1080_30fps', '10386895-uhd_2560_1440_30fps', '10386895-uhd_3840_2160_30fps'], to: 14 },
  refineryDusk: { id: 10386901, still: 'business-chemical-energy-fuel-10386901', files: ['10386901-sd_960_540_30fps', '10386901-hd_1280_720_30fps', '10386901-hd_1920_1080_30fps', '10386901-hd_2560_1440_30fps', '10386901-uhd_3840_2160_30fps'], to: 14 },
  refineryDay: { id: 10407687, still: 'business-chemical-energy-fuel-10407687', files: ['10407687-sd_960_540_30fps', '10407687-hd_1280_720_30fps', '10407687-hd_1920_1080_30fps', '10407687-hd_2560_1440_30fps', '10407687-hd_3840_2160_30fps'], to: 14 },
  pumpjack: { id: 41217556, still: 'pexels-photo-41217556', files: ['17660431_960_540_30fps', '17660432_1280_720_30fps', '17660433_1920_1080_30fps', '17660434_2560_1440_30fps', '17660435_3840_2160_30fps'], to: 14 },
  cranes: { id: 32636373, still: 'pexels-photo-32636373', files: ['13916853_960_540_30fps', '13916854_1280_720_30fps', '13916855_1920_1080_30fps', '13916856_2560_1440_30fps', '13916857_3840_2160_30fps'], to: 14.5 },
  yard: { id: 6595369, still: 'pexels-photo-6595369', files: ['6595369-sd_960_540_24fps', '6595369-hd_1280_720_24fps', '6595369-hd_1920_1080_24fps', '6595369-uhd_2560_1440_24fps', '6595369-uhd_3840_2160_24fps'], to: 12 },
  welder: { id: 32243438, still: 'pexels-photo-32243438', files: ['13751410_960_540_50fps', '13751411_1280_720_50fps', '13751412_1920_1080_50fps', '13751413_2560_1440_50fps', '13751414_3840_2160_50fps'], to: 6.8 },
  towers: { id: 13764227, still: 'pexels-photo-13764227', files: ['13764227-sd_960_540_24fps', '13764227-hd_1280_720_24fps', '13764227-hd_1920_1080_24fps', '13764227-uhd_2560_1440_24fps', '13764227-uhd_3840_2160_24fps'], to: 14 },
  engineers: { id: 8964792, still: 'adult-analyzing-appoint-architect-8964792', files: ['8964792-sd_960_540_25fps', '8964792-hd_1280_720_25fps', '8964792-hd_1920_1080_25fps', '8964792-uhd_2560_1440_25fps', '8964792-uhd_3840_2160_25fps'], to: 3, rate: 0.55 },
  whiteAirliner: { id: 34247711, still: 'plane-at-high-altitude-34247711', files: ['14512553_960_540_30fps', '14512554_1280_720_30fps', '14512555_1920_1080_30fps', '14512556_2560_1440_30fps', '14512557_3840_2160_30fps'], to: 14 },
  windfarm: { id: 9790229, still: '4-k-battery-california-clean-9790229', files: ['9790229-sd_960_540_30fps', '9790229-hd_1280_720_30fps', '9790229-hd_1920_1080_30fps', '9790229-uhd_2560_1440_30fps', '9790229-uhd_3840_2160_30fps'], to: 14 },
  ship: { id: 34043267, still: 'pexels-photo-34043267', files: ['14437632_960_540_30fps', '14437633_1280_720_30fps', '14437634_1920_1080_30fps', '14437635_2560_1440_30fps', '14437636_3840_2160_30fps'], to: 14 },
  tanker: { id: 9654558, still: 'above-sea-boat-cargo-ship-life-at-sea-9654558', files: ['9654558-sd_960_540_24fps', '9654558-hd_1280_720_24fps', '9654558-hd_1920_1080_24fps', '9654558-uhd_2560_1440_24fps', '9654558-uhd_3840_2160_24fps'], to: 9.6 },
  tankerAtSea: { id: 13752447, still: 'oil-tanker-at-anchor-13752447', files: ['13752447-sd_960_540_30fps', '13752447-hd_1280_720_30fps', '13752447-hd_1920_1080_30fps'], to: 14 },
  river: { id: 35699214, still: 'pexels-photo-35699214', files: ['15130051_960_540_25fps', '15130055_1280_720_25fps', '15130059_1920_1080_25fps', '15130065_2560_1440_25fps', '15130069_3840_2160_25fps'], to: 14 },
  city: { id: 33143969, still: '4k-drone-footage-above-the-city-iraq-kurd-33143969', files: ['14125649_960_540_30fps', '14125650_1280_720_30fps', '14125651_1920_1080_30fps', '14125652_2560_1440_30fps', '14125653_3840_2160_30fps'], to: 14 },
  samarra: { id: 6369279, still: 'al-ula-al-ula-saudi-arabia-ancient-arabia-6369279', files: ['6369279-sd_960_540_24fps', '6369279-hd_1280_720_24fps', '6369279-hd_1920_1080_24fps', '6369279-uhd_2560_1440_24fps', '6369279-uhd_3840_2160_24fps'], to: 11.6 },
} as const satisfies Record<string, Film>;

/** Films made for this site from still pictures, and always served from it: public/motion holds them at 720, 1080 and 1440 lines. */
export const madeFilms: Record<'storageTanks' | 'buildingSite' | 'hospitalDrip', { name: string; still: string; to: number; rate?: number }> = {
  storageTanks: { name: 'storage-tanks', still: 'scenes/storage-tanks.jpg', to: 13.9, rate: 1.4 },
  buildingSite: { name: 'building-site-v3', still: 'sectors/construction/building-site.jpg', to: 13.9 },
  hospitalDrip: { name: 'hospital-drip', still: 'sectors/private-medical/hospital-drip.jpg', to: 13.9 },
};
const isMade = (name: string): name is keyof typeof madeFilms => name in madeFilms;
/** How long a film plays before its loop, and how fast. */
export const timing = (name: MovingName): { to: number; rate?: number } => (isMade(name) ? madeFilms[name] : films[name]);

/** Photographs in high resolution, also from Pexels. They drift slowly instead of playing. */
export const photos = {
  flare: { id: 13247379, still: 'pexels-photo-13247379' },
  baghdad: { id: 5693617, still: 'pexels-photo-5693617' },
} as const;

export type MovingName = keyof typeof films | keyof typeof madeFilms;
export type FilmName = MovingName | keyof typeof photos;
export const isPhoto = (name: FilmName): name is keyof typeof photos => name in photos;

/** Zooms wide page headers so that the subject sits beside the heading, not behind it. */
export const framing: Partial<Record<FilmName, string>> = {
  ship: 'lg:ltr:origin-[0%_60%] lg:ltr:scale-[1.32]',
  tankerAtSea: 'lg:ltr:origin-[0%_35%] lg:ltr:scale-[1.28]',
  samarra: 'lg:ltr:origin-[0%_30%] lg:ltr:scale-[1.38]',
  engineers: 'lg:ltr:origin-[0%_70%] lg:ltr:scale-[1.35]',
  buildingSite: 'lg:ltr:origin-[0%_15%] lg:ltr:scale-[1.45]',
  whiteAirliner: 'lg:ltr:origin-[0%_22%] lg:ltr:scale-[1.55]',
  hospitalDrip: 'lg:ltr:origin-[0%_25%] lg:ltr:scale-[1.4]',
};

const sizes = [540, 720, 1080, 1440, 2160] as const;
/** The sizes this site has its own copy of, written by scripts/fetch-films.mjs during each build on Vercel. 0 is the still. */
const copies = (name: FilmName): readonly number[] => (local as Record<string, number[]>)[name] ?? [];
/** Set to "1" to serve every film from this site. Until then Pexels serves them and the copies take over if it fails. */
const ownFirst = process.env.NEXT_PUBLIC_OWN_FILMS === '1';

/** The 4K still, from this site where there is a copy. */
export function stillSource(name: FilmName) {
  if (copies(name).includes(0)) return `/films/${name}.jpg`;
  if (isMade(name)) return `/images/${madeFilms[name].still}`;
  if (isPhoto(name)) return `https://images.pexels.com/photos/${photos[name].id}/${photos[name].still}.jpeg?auto=compress&cs=tinysrgb&w=3840`;
  return `https://images.pexels.com/videos/${films[name].id}/${films[name].still}.jpeg?auto=compress&cs=tinysrgb&w=3840`;
}

/** Film files to try in order, starting with the one that matches the screen. 4K goes to screens that can show it. */
export function filmSources(name: MovingName, pixels: number, compact: boolean, light = false) {
  // Phones never need more than 1080 lines, however dense the screen.
  const ideal = compact ? Math.min(2, pixels > 1200 ? 2 : pixels > 600 ? 1 : 0) : pixels > 2100 ? 4 : pixels > 1200 ? 3 : pixels > 900 ? 2 : pixels > 600 ? 1 : 0;
  const best = light ? Math.min(1, ideal) : ideal;
  if (isMade(name)) return sizes.slice(1, Math.min(3, Math.max(1, best)) + 1).map((size) => `/motion/${madeFilms[name].name}-${size}.mp4`).reverse();
  const film = films[name];
  const wanted = sizes.slice(0, Math.min(best + 1, film.files.length));
  const own = wanted.filter((size) => copies(name).includes(size)).map((size) => `/films/${name}-${size}.mp4`).reverse();
  const pexels = wanted.map((_, i) => `https://videos.pexels.com/video-files/${film.id}/${film.files[i]}.mp4`).reverse();
  return ownFirst ? [...own, ...pexels] : [...pexels, ...own];
}
