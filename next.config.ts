import type { NextConfig } from 'next';
import { defaultLocale, homeLocales, locales, translated } from './src/i18n/config';
import { legacyRedirects } from './src/lib/legacy-redirects';

const isDev = process.env.NODE_ENV !== 'production';

const csp = [
  "default-src 'self'",
  // Next.js inlines its bootstrap scripts, so 'unsafe-inline' is needed while pages stay static.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://challenges.cloudflare.com https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.google-analytics.com https://www.googletagmanager.com",
  "media-src 'self' https://videos.pexels.com",
  "font-src 'self'",
  "connect-src 'self' https://challenges.cloudflare.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  'frame-src https://www.google.com https://maps.google.com https://challenges.cloudflare.com',
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
].join('; ');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The CMS opens on 127.0.0.1 in development.
  allowedDevOrigins: ['127.0.0.1'],
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 80],
    // 4K stills come from Pexels until "npm run fetch:films" has copied them to this site.
    remotePatterns: [
      ...['/videos/**', '/photos/**'].map((pathname) => ({ protocol: 'https' as const, hostname: 'images.pexels.com', pathname })),
      // Staff photos are still on the old website. Copy them to public/images before the domain moves.
      { protocol: 'https', hostname: 'www.al-maseer.com', pathname: '/wp-content/uploads/**' },
    ],
  },
  // Content is read from disk, so make sure it ships with server functions.
  outputFileTracingIncludes: { '/**': ['./content/**/*', './public/documents/**/*'] },

  async headers() {
    const base = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
    ];
    return [
      { source: '/:path*', headers: base },
      { source: '/films/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
      { source: '/motion/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
      // The CMS manages its own resources, so the strict policy applies to the public site only.
      {
        source: '/((?!keystatic|api/keystatic).*)',
        headers: [{ key: 'Content-Security-Policy', value: csp }],
      },
    ];
  },

  async redirects() {
    return [
      ...legacyRedirects,
      { source: `/${defaultLocale}`, destination: '/', permanent: true },
      { source: `/${defaultLocale}/:path*`, destination: '/:path*', permanent: true },
      // An address under /ar or /ku that is not translated leads to the English page.
      ...homeLocales.map((l) => ({ source: `/${l}/:path(${translated[l].length ? `(?!${translated[l].map((p) => p.slice(1)).join('|')})` : ''}.+)`, destination: '/:path', permanent: false })),
    ];
  },

  async rewrites() {
    // Serve the default locale without a prefix. Real files are matched before these rules run. Do not exclude
    // addresses that end in a file extension: Vercel fetches page data for clicked links from addresses in ".rsc".
    const reserved = [...[...locales, ...homeLocales].map((l) => `${l}(?:/|$)`), 'api/', 'keystatic', '_next/'].join('|');
    return [
      { source: '/', destination: `/${defaultLocale}` },
      { source: `/:path((?!${reserved}).*)`, destination: `/${defaultLocale}/:path` },
    ];
  },
};

export default nextConfig;
