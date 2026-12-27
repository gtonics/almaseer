type Item = { title: string; text: string };
type Node = {
  slug: string; name: string; summary: string; parent: string | null; order: number | null; image: string | null; imagePosition: string;
  covers: readonly Item[]; audiences: readonly string[];
};
export type Branch = { id: string; name: string; text: string; image: string; position: string };

/**
 * Oil & Gas and Renewable Energy have pages of their own under Energy. This puts every sector in order, gives a parent
 * the list of its branches, and lets it answer searches for everything they cover.
 */
export function sectorTree<T extends Node>(all: readonly T[]) {
  const sorted = [...all].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  return sorted.map((s) => {
    const children = sorted.filter((c) => c.parent === s.slug);
    return {
      ...s,
      image: s.image ?? '/images/sectors/energy/image.jpg',
      covers: [...s.covers, ...children.flatMap((c) => c.covers)],
      audiences: [...s.audiences, ...children.flatMap((c) => c.audiences)],
      branches: children.map((c): Branch => ({ id: c.slug, name: c.name, text: c.summary, image: c.image ?? '', position: c.imagePosition })),
    };
  });
}
