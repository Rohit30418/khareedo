export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')   // replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, '');      // remove starting/ending hyphens
}
