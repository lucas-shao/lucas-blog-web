export function backfillFeatured<T extends { id: string }>(
  featured: T[],
  fallback: T[],
  limit = 3,
): T[] {
  const result: T[] = [];
  const seen = new Set<string>();
  for (const item of featured) {
    if (result.length >= limit) {
      break;
    }
    if (!seen.has(item.id)) {
      result.push(item);
      seen.add(item.id);
    }
  }
  if (result.length >= limit) {
    return result;
  }
  for (const item of fallback) {
    if (result.length >= limit) {
      break;
    }
    if (!seen.has(item.id)) {
      result.push(item);
      seen.add(item.id);
    }
  }
  return result;
}
