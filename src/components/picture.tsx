'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { stillSource, type FilmName } from './live/films';
import { LiveFilm } from './live/live-film';

/**
 * A picture that fills its frame. With a film, it shows the 4K still and then the film. If the still cannot
 * load, the picture stored in the CMS takes its place.
 */
export function Picture({ src, film, position, play, alt = '', className = '', ...rest }: Omit<ImageProps, 'src' | 'alt' | 'fill'> & {
  src: string; film?: FilmName; position?: string; play?: boolean; alt?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Image {...rest} src={film && !failed ? stillSource(film) : src} alt={alt} fill onError={() => setFailed(true)}
        className={`object-cover ${className}`} style={{ objectPosition: position || '50% 50%' }} />
      {film && <LiveFilm film={film} position={position} play={play} />}
    </>
  );
}
