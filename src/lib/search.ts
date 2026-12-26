const normalise = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '');

/** True when every word of the query appears in the text. Simple plurals also match the singular. */
export function matches(query: string, text: string): boolean {
  const haystack = normalise(text);
  return normalise(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => haystack.includes(w) || (w.length > 3 && w.endsWith('s') && haystack.includes(w.slice(0, -1))));
}
