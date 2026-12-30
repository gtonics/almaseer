# Footage

Every picture is real, from Pexels, at 4K or more except the tanker at sea (1080p). The storage tanks, building site and hospital drip are films made from Pexels photographs and served from `public/motion`. All are films except the photographs marked below, which drift slowly. The [Pexels licence](https://www.pexels.com/license/) allows free commercial use and editing, and does not require credit. Do not suggest that people, brands or places shown endorse Almaseer Insurance.

The site never says that a film shows Almaseer Insurance's own clients, projects or premises.

| Film | Main use | Source | Where it was shot |
| --- | --- | --- | --- |
| Refinery | Home, Energy | [Pexels 10386895](https://www.pexels.com/video/10386895/) | Not stated |
| Refinery at dusk | Iraqi Businesses | [Pexels 10386901](https://www.pexels.com/video/10386901/) | Not stated |
| Gas flare (photograph, 2736 by 3648, shown at half width) | Oil & Gas highlight | [Pexels 13247379](https://www.pexels.com/photo/13247379/) | Arumel, Kirkuk Governorate, Iraq, according to the page |
| Refinery at sunset | Homepage list, Energy | [Pexels 10407687](https://www.pexels.com/video/10407687/) | Not stated |
| Hospital drip (film made from a photograph) | Private Medical | [Pexels 6129691](https://www.pexels.com/photo/6129691/), by RDNE Stock project. Camera move, hand movement and monitor traces were added | Not stated |
| Pumpjack | Energy | [Pexels 41217556](https://www.pexels.com/video/41217556/) | Not stated. The author films in Patagonia, Argentina |
| Cranes | Homepage project, Liability | [Pexels 32636373](https://www.pexels.com/video/32636373/) | Not stated |
| Yard | Transportation | [Pexels 6595369](https://www.pexels.com/video/6595369/) | Not stated |
| Welder | Liability | [Pexels 32243438](https://www.pexels.com/video/32243438/) | Not stated |
| Towers | Commercial Property, Key Facts | [Pexels 13764227](https://www.pexels.com/video/13764227/) | A city in the United States, according to the tags |
| Engineers | Services | [Pexels 8964792](https://www.pexels.com/video/8964792/) | Not stated |
| Building site (film made from a photograph) | Construction | [Pexels 15511799](https://www.pexels.com/photo/15511799/), by Dextar Studio. Clouds, the turning of three cranes and camera movement were added, and company names on the cranes removed | Not stated |
| Baghdad at night (photograph) | Contact Us | [Pexels 5693617](https://www.pexels.com/photo/5693617/) | Baghdad |
| White airliner | Personal Accident & Travel | [Pexels 34247711](https://www.pexels.com/video/34247711/), by Dave Planes | Not stated |
| Windfarm | Research & Development | [Pexels 9790229](https://www.pexels.com/video/9790229/) | California, according to the file name |
| Ship | International Businesses | [Pexels 34043267](https://www.pexels.com/video/34043267/) | Not stated |
| Tanker | Insurance Solutions, Transportation | [Pexels 9654558](https://www.pexels.com/video/9654558/) | At sea |
| River | Claims | [Pexels 35699214](https://www.pexels.com/video/35699214/) | Not stated |
| City | Iraqi Businesses | [Pexels 33143969](https://www.pexels.com/video/33143969/) | Iraq. The page says Erbil, but the mountains suggest another city in the Kurdistan Region, so the site does not name it |
| Samarra | About Us | [Pexels 6369279](https://www.pexels.com/video/6369279/) | Samarra, Iraq |
| Storage tanks (film made from a photograph) | Iraqi Businesses, homepage | [Pexels 31403876](https://www.pexels.com/photo/31403876/), by Jan van der Wolf. The camera move, clouds and shadows were added | Not stated |
| Tanker at sea (film, 1080p) | International Businesses, homepage | [Pexels 13752447](https://www.pexels.com/video/13752447/), by Punit Singh | At sea |

Closing sections and backgrounds reuse these films on other pages.

The dot map of Iraq is drawn from Natural Earth, which is in the public domain.

## Where the files are served from

Each build on Vercel copies the stills and the 720 and 1080 line films to the site (`scripts/fetch-films.mjs`). Stills come from the copies. Films play from Pexels, and the copies take over if Pexels fails.

To serve every film from the site, in all sizes up to 4K, set `NEXT_PUBLIC_OWN_FILMS=1` on Vercel and deploy again. Films use a lot of data, so do this on a plan with a suitable allowance: the Hobby plan can pause a site that exceeds its limit.

## Pictures for shared links

Each page has its own 1200 x 630 picture in `public/share`, shown when its link is shared. They are drawn from the page's photo and name by `python3 scripts/share-images.py`. Run it again after changing either. The homepage, and any page not in `src/lib/share-images.json`, uses `public/og.jpg`.
