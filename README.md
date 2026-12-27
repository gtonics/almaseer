# Almaseer Insurance website

Next.js 16, React 19, TypeScript, Tailwind CSS 4 and the Keystatic CMS. All pages are pre-rendered.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000, content editor at http://127.0.0.1:3000/keystatic
npm run check      # types, lint and production build
```

Needs Node 20.9 or later. To see inquiries arrive during development, set `INQUIRY_DELIVERY=log` in `.env.local`.

## Before launch

1. Work through `docs/CONFIRM-BEFORE-LAUNCH.md` with Almaseer Insurance.
2. Run `npm run migrate:documents` **while the old WordPress site is still online**. It copies the policy PDFs into
   `public/documents`. Until then, document links point to the old site and will break when the domain moves.
3. Set the environment variables in `.env.example`. **The forms need an email service or a webhook to send by themselves.** Without
   one, or if it fails, the visitor gets the finished message to send from their own email.
4. Run `npm run fetch:films` so that the 4K footage comes from this site. See "Footage" below.
5. Turn on Cloudflare Turnstile. The built-in rate limit works per server, so it slows abuse but does not stop it.
6. Set `CLAIMS_TO` so that loss reports reach the claims team, not the sales inbox.

## Deploy to Vercel

Push to GitHub, import the repository, and add the environment variables. No other settings are needed. Preview
deployments tell search engines not to index them.

## Edit content

Everything visitors read on the pages lives in `content/en` and can be edited in the CMS. Menu labels, buttons and form
messages are in `src/i18n/en.ts`. A few closing calls to action are written in their page files.

To let the client edit the live site, connect Keystatic to GitHub: set `NEXT_PUBLIC_KEYSTATIC_REPO`, open `/keystatic`
locally, and follow the prompts to create the GitHub app and the remaining keys. Each save becomes a commit, and Vercel
redeploys. Until this is set, `/keystatic` returns 404 in production.

Section IDs connect content to the page layout, so leave them as they are. Removing a section hides it from the page.

## Footage

Headers and sector pictures play short silent films over a still. All of it is real 4K footage, listed in
`src/components/live/films.ts` and credited in `docs/FOOTAGE.md`.

- Screens get the size they can show: 4K on large high-density screens, less on small ones and phones.
- **Run `npm run fetch:films` before launch** (it needs ffmpeg). It copies the 4K stills and films to `public/films`,
  trims and compresses them. Until then they come straight from Pexels in much larger files.
- The still remains, and no film is downloaded, for visitors who ask for reduced motion or data saving, or who are on a
  slow connection. If a 4K still cannot load, the smaller copy in the CMS takes its place.
- Every moving header and the footer have a pause button. Keep one on any new page: WCAG 2.2.2 requires it.
- **If you replace a picture in the CMS, its film goes with it** and the new picture is shown on its own. Use pictures at
  least 3840 pixels wide. To add a film, list it in `films.ts` and add its still's SHA-1 to `src/lib/scenes.ts`.

## Market share

The two audience panels on the homepage and the example project on Insurance Solutions are edited in the CMS under "Homepage story and example project". The homepage infographic is edited in the CMS under "Market share". Update the figure, the text and the source together
each time the Diwan publishes new figures, or clear "Show on the website" to hide it. The dots recount themselves.

## Where things are

| Path | What it holds |
| --- | --- |
| `keystatic.config.ts` | Content model |
| `src/app/[lang]` | Pages |
| `src/app/actions.ts` | Inquiry and loss report handling: validation, spam checks, delivery |
| `src/components` | Components |
| `src/app/globals.css` | Colours, type scale, motion |
| `src/lib/guide.ts` | Decision tree for the "Find the right team" guide |
| `src/lib/legacy-redirects.ts` | Old WordPress addresses and their new pages |
| `src/lib/schema-org.ts` | Structured data |

## Design rules

- Lime (`#97c356`) is for dark backgrounds only. On white it fails contrast, so use leaf (`#2f7a3e`).
- Blue is for actions and the current position. Do not use it as decoration.
- Square corners, hairline rules, no drop shadows on content.
- Numbers mark steps only when the order matters.
- Company figures are shown as facts in a table. Do not add a statistic unless Almaseer Insurance has confirmed it.

The typeface is Archivo, under the SIL Open Font License (`src/fonts/ARCHIVO-LICENSE.txt`).
