/**
 * Calculates the SQL OFFSET for 1-based page pagination.
 */
export const getPaginationOffset = (page: number, limit: number): number =>
  (page - 1) * limit;

/**
 * Calculates the total number of pages (minimum 1) for a given total count and page size.
 */
export const getTotalPages = (total: number, limit: number): number =>
  Math.max(1, Math.ceil(total / limit));
