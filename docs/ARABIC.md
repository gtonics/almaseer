# Arabic and Kurdish

- **Kurdish (Sorani):** the homepage, at `/ku`.
- **Arabic:** the homepage at `/ar`, and Claims, Contact Us, Iraqi Businesses, Energy, Oil & Gas, Renewable Energy and Construction under `/ar`. The list is `translated` in `src/i18n/config.ts`.

Links lead to the translated page where there is one, and to the English page otherwise. The globe in the header opens the same page in the other language, or its homepage.

- **Arabic pages:** `content/ar`. In the CMS they are under Arabic. They do not follow changes to the English text.
- **Homepages, menus and forms:** `src/i18n/ar.ts` and `src/i18n/ku.ts`. They are not in the CMS. Homepage figures come from the English content, but the sentences around them do not change by themselves.
- **A missing translation** shows the English text.
- **Inquiries** arrive with English sector names. Answers chosen from a list arrive in the language of the page.
- **Typeface:** Cairo, for letters and figures. The published Cairo lacks five letters that Kurdish needs (ڕ ڵ ۆ ێ ە), so the copy in `src/fonts` has them added from its own shapes. Do not replace it with the standard download.

Before launch, ask a native speaker of each language who works in insurance to review the wording. Several terms have a set legal meaning in Iraq.

## Translating another page into Arabic

1. Copy its file from `content/en` to the same place in `content/ar` and translate it. Keep file names, section IDs and field IDs unchanged.
2. Add its English address to `translated.ar` in `src/i18n/config.ts`.
3. For a solution, that is all. For any other page, copy `src/app/ar/claims/page.tsx` to a folder with the page's name and change the import.
4. Look for text that is still in English: strings missing from `src/i18n/ar.ts` show in English.
