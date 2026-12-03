/** Number of pages for `total` items at `pageSize` per page (at least 1). */
export const pageCount = (total: number, pageSize: number): number =>
  Math.max(1, Math.ceil((total || 0) / pageSize));

/** The items on 1-based `page`, for lists the API returns in full. */
export const slicePage = <T>(items: T[], page: number, pageSize: number): T[] =>
  items.slice((page - 1) * pageSize, page * pageSize);
