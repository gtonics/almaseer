import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Al Maseer Insurance', short_name: 'Al Maseer', start_url: '/', display: 'browser',
    background_color: '#ffffff', theme_color: '#071a33', icons: [{ src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' }],
  };
}
