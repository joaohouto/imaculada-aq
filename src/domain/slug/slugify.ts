/**
 * Gera um slug URL-safe (sem acentos, minúsculas, hífens) a partir de um título.
 * Retorna string vazia se o título contiver apenas símbolos.
 */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

/**
 * Resolve colisões de slug acrescentando sufixo numérico (-2, -3, ...).
 */
export function resolveUniqueSlug(
  title: string,
  existingSlugs: ReadonlySet<string>,
  fallback = "item",
): string {
  const base = slugify(title) || fallback;
  if (!existingSlugs.has(base)) {
    return base;
  }

  let suffix = 2;
  while (existingSlugs.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}
