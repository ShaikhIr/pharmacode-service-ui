export interface TableQuery {
  page: number;
  size: number;
  sort?: string;
  direction?: 'asc' | 'desc';
  search?: string;
  filters?: Record<string, unknown>;
}

export const DEFAULT_TABLE_QUERY: TableQuery = {
  page: 0,
  size: 20,
};

/** Convert a TableQuery into the query-params shape Spring's Pageable expects. */
export function toSpringParams(q: TableQuery): Record<string, string | number | boolean> {
  const params: Record<string, string | number | boolean> = {
    page: q.page,
    size: q.size,
  };
  if (q.sort) params['sort'] = q.direction ? `${q.sort},${q.direction}` : q.sort;
  if (q.search) params['search'] = q.search;
  if (q.filters) {
    for (const [key, value] of Object.entries(q.filters)) {
      if (value !== null && value !== undefined && value !== '') {
        params[key] = value as string | number | boolean;
      }
    }
  }
  return params;
}
