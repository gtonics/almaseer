/** Stands in for a photo until there is one. Letters after a name, such as ACII, are left out. */
export const initials = (name: string) => name.split(' ').filter((w) => w !== w.toUpperCase()).map((w) => w[0]).slice(0, 2).join('');
