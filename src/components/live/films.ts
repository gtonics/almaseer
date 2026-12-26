import local from './films.local.json';

type Film = {
  /** Pexels video number. The film's page is https://www.pexels.com/video/<id>/ */
  id: number;
  still: string;
  /** File names at 540, 720, 1080, 1440 and 2160 lines. */
  files: readonly [string, string, string, string, string];
  /** Seconds that play before the loop. */
  to: number;
};

/** Real 4K footage under the Pexels licence: free for commercial use, credit optional. See docs/FOOTAGE.md. */
export const films = {
  refinery: { id: 10386895, still: 'business-chemical-energy-fuel-10386895', files: ['10386895-sd_960_540_30fps', '10386895-hd_1280_720_30fps', '10386895-hd_1920_1080_30fps', '10386895-uhd_2560_1440_30fps', '10386895-uhd_3840_2160_30fps'], to: 14 },
  pumpjack: { id: 41217556, still: 'pexels-photo-41217556', files: ['17660431_960_540_30fps', '17660432_1280_720_30fps', '17660433_1920_1080_30fps', '17660434_2560_1440_30fps', '17660435_3840_2160_30fps'], to: 14 },
  cranes: { id: 32636373, still: 'pexels-photo-32636373', files: ['13916853_960_540_30fps', '13916854_1280_720_30fps', '13916855_1920_1080_30fps', '13916856_2560_1440_30fps', '13916857_3840_2160_30fps'], to: 14.5 },
  yard: { id: 6595369, still: 'pexels-photo-6595369', files: ['6595369-sd_960_540_24fps', '6595369-hd_1280_720_24fps', '6595369-hd_1920_1080_24fps', '6595369-uhd_2560_1440_24fps', '6595369-uhd_3840_2160_24fps'], to: 12 },
  welder: { id: 32243438, still: 'pexels-photo-32243438', files: ['13751410_960_540_50fps', '13751411_1280_720_50fps', '13751412_1920_1080_50fps', '13751413_2560_1440_50fps', '13751414_3840_2160_50fps'], to: 6.8 },
  towers: { id: 13764227, still: 'pexels-photo-13764227', files: ['13764227-sd_960_540_24fps', '13764227-hd_1280_720_24fps', '13764227-hd_1920_1080_24fps', '13764227-uhd_2560_1440_24fps', '13764227-uhd_3840_2160_24fps'], to: 14 },
  laboratory: { id: 8381327, still: 'pexels-photo-8381327', files: ['8381327-sd_960_540_25fps', '8381327-hd_1280_720_25fps', '8381327-hd_1920_1080_25fps', '8381327-uhd_2560_1440_25fps', '8381327-uhd_3840_2160_25fps'], to: 11.6 },
  aircraft: { id: 36248449, still: 'aeroplane-aircraft-airplane-airplanes-36248449', files: ['15372579_960_540_30fps', '15372580_1280_720_30fps', '15372581_1920_1080_30fps', '15372582_2560_1440_30fps', '15372583_3840_2160_30fps'], to: 6.8 },
  windfarm: { id: 9790229, still: '4-k-battery-california-clean-9790229', files: ['9790229-sd_960_540_30fps', '9790229-hd_1280_720_30fps', '9790229-hd_1920_1080_30fps', '9790229-uhd_2560_1440_30fps', '9790229-uhd_3840_2160_30fps'], to: 14 },
  ship: { id: 34043267, still: 'pexels-photo-34043267', files: ['14437632_960_540_30fps', '14437633_1280_720_30fps', '14437634_1920_1080_30fps', '14437635_2560_1440_30fps', '14437636_3840_2160_30fps'], to: 14 },
  tanker: { id: 9654558, still: 'above-sea-boat-cargo-ship-life-at-sea-9654558', files: ['9654558-sd_960_540_24fps', '9654558-hd_1280_720_24fps', '9654558-hd_1920_1080_24fps', '9654558-uhd_2560_1440_24fps', '9654558-uhd_3840_2160_24fps'], to: 9.6 },
  river: { id: 35699214, still: 'pexels-photo-35699214', files: ['15130051_960_540_25fps', '15130055_1280_720_25fps', '15130059_1920_1080_25fps', '15130065_2560_1440_25fps', '15130069_3840_2160_25fps'], to: 14 },
  city: { id: 33143969, still: '4k-drone-footage-above-the-city-iraq-kurd-33143969', files: ['14125649_960_540_30fps', '14125650_1280_720_30fps', '14125651_1920_1080_30fps', '14125652_2560_1440_30fps', '14125653_3840_2160_30fps'], to: 14 },
  samarra: { id: 6369279, still: 'al-ula-al-ula-saudi-arabia-ancient-arabia-6369279', files: ['6369279-sd_960_540_24fps', '6369279-hd_1280_720_24fps', '6369279-hd_1920_1080_24fps', '6369279-uhd_2560_1440_24fps', '6369279-uhd_3840_2160_24fps'], to: 11.6 },
} as const satisfies Record<string, Film>;

export type FilmName = keyof typeof films;

/** Zooms wide page headers so that the subject sits beside the heading, not behind it. */
export const framing: Partial<Record<FilmName, string>> = {
  ship: 'lg:ltr:origin-[0%_60%] lg:ltr:scale-[1.32]',
  samarra: 'lg:ltr:origin-[0%_30%] lg:ltr:scale-[1.38]',
};

const sizes = [540, 720, 1080, 1440, 2160] as const;
const copied = (name: FilmName) => (local as string[]).includes(name);

/** The 4K still. It comes from this site once "npm run fetch:films" has run, and from Pexels until then. */
export function stillSource(name: FilmName) {
  return copied(name) ? `/films/${name}.jpg` : `https://images.pexels.com/videos/${films[name].id}/${films[name].still}.jpeg?auto=compress&cs=tinysrgb&w=3840`;
}

/** Film files to try in order, starting with the one that matches the screen. 4K goes to screens that can show it. */
export function filmSources(name: FilmName, pixels: number, compact: boolean) {
  // Phones never need more than 1080 lines, however dense the screen.
  const best = compact ? Math.min(2, pixels > 1200 ? 2 : pixels > 600 ? 1 : 0) : pixels > 2100 ? 4 : pixels > 1200 ? 3 : pixels > 900 ? 2 : pixels > 600 ? 1 : 0;
  const film = films[name];
  return sizes.slice(0, best + 1).map((size, i) => (copied(name) ? `/films/${name}-${size}.mp4` : `https://videos.pexels.com/video-files/${film.id}/${film.files[i]}.mp4`)).reverse();
}
