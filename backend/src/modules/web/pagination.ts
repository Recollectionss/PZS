export type PageItem = { ellipsis: true } | { page: number; current: boolean };

/**
 * Page numbers to display, sliding with the current page n out of k:
 * 1, n-1, n, n+1, k-2, k-1, k  (duplicates merged, gaps shown as an ellipsis).
 * A gap of exactly one page is filled with that page instead of an ellipsis.
 */
export function buildPageItems(current: number, total: number): PageItem[] {
  const wanted = new Set(
    [1, current - 1, current, current + 1, total - 2, total - 1, total].filter(
      (p) => p >= 1 && p <= total,
    ),
  );
  const pages = [...wanted].sort((a, b) => a - b);

  const items: PageItem[] = [];
  pages.forEach((page, i) => {
    const prev = pages[i - 1];
    if (prev !== undefined) {
      if (page - prev === 2) items.push({ page: prev + 1, current: false });
      else if (page - prev > 2) items.push({ ellipsis: true });
    }
    items.push({ page, current: page === current });
  });
  return items;
}
