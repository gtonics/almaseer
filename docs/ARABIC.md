# Adding Arabic

The site is ready for a second language. Layouts use logical directions, and a mirrored layout has been checked for overflow.

1. `src/i18n/config.ts`: change `locales` to `['en', 'ar']`. Arabic pages are then served under `/ar`, and
   `hreflang` links and the sitemap include them automatically.
2. Copy `content/en` to `content/ar` and translate it. Keep file names, section IDs and field IDs unchanged.
3. Create `src/i18n/ar.ts` with the type `Dictionary`, and add it in `src/i18n/index.ts`.
4. `keystatic.config.ts`: add the Arabic collections to the CMS from `contentFor('ar')`, with an `ar` suffix on each key.
5. Add an Arabic typeface. Archivo has no Arabic letters. IBM Plex Sans Arabic is a close match in weight and tone.
6. Add a language switch to the header and footer.
7. Translate the text still written in page files: closing calls to action, and the counts in the two search components.
8. `src/app/actions.ts` reads sector names in English for the inquiry email. Keep that if the team works in English.

Ask an insurance professional who is a native speaker to review policy terms. Several have a set legal meaning in Iraq.
