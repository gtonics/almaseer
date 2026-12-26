# Arabic and Kurdish

The homepage exists in English (`/`), Arabic (`/ar`) and Sorani Kurdish (`/ku`). The other pages are in English, and links on the translated homepages lead to them. The globe in the header lists the languages on every page, and each one opens its homepage.

- **Words:** `src/i18n/ar.ts` and `src/i18n/ku.ts`. They are not in the CMS.
- **Figures, links and pictures** come from the English content, so a new market share figure appears in all three languages. The sentences around it do not change by themselves: when you edit the English homepage, update both files.
- **A missing translation** shows the English text.
- **Typeface:** Cairo, for letters and figures. The published Cairo lacks five letters that Kurdish needs (ڕ ڵ ۆ ێ ە), so the copy in `src/fonts` has them added from its own shapes. Do not replace it with the standard download.

Before launch, ask a native speaker of each language who works in insurance to review the wording. Several terms have a set legal meaning in Iraq.

## Translating the rest of the site

1. Copy `content/en` to `content/ar` and translate it. Keep file names, section IDs and field IDs unchanged.
2. In `src/i18n/config.ts`, move `ar` from `homeLocales` to `locales`, and remove `src/app/ar` and the entry in `src/i18n/localise.ts`.
3. Complete `src/i18n/ar.ts`, and add the Arabic collections to `keystatic.config.ts` with `contentFor('ar')`.
4. In `src/lib/seo.ts`, list the translated pages under `languages`. Make the globe in `header.tsx` lead to the same page in the other language.
5. Translate the text still written in page files: closing calls to action, and the counts in the two search components.
