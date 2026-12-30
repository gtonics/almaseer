'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { isPhoto, stillSource, type FilmName } from './live/films';
import { LiveFilm } from './live/live-film';
import { useDrift } from './live/drift';

/**
 * A picture that fills its frame. With a film, it shows the 4K still and then the film. A photograph drifts slowly. If the still cannot
 * load, the picture stored in the CMS takes its place.
 */
export function Picture({ src, film, position, play, small, alt = '', className = '', ...rest }: Omit<ImageProps, 'src' | 'alt' | 'fill'> & {
  src: string; film?: FilmName; position?: string; play?: boolean; small?: boolean; alt?: string;
}) {
  const [failed, setFailed] = useState(false);
  const drift = useDrift(!!film && isPhoto(film) && play !== false);
  return (
    <>
      <Image {...rest} ref={drift} src={film && !failed ? stillSource(film) : src} alt={alt} fill onError={() => setFailed(true)}
        className={`object-cover ${className}`} style={{ objectPosition: position || '50% 50%' }} />
      {film && !isPhoto(film) && <LiveFilm film={film} position={position} play={play} small={small} />}
    </>
  );
}
