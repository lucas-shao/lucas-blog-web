export interface ArticleFilters {
  category: string;
  tag: string;
  project: string;
  page: number;
}

export function parseArticleFilters(search: string | URLSearchParams): ArticleFilters {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const pageRaw = Number(params.get('page') ?? '1');
  const page = Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1;
  return {
    category: params.get('category') ?? '',
    tag: params.get('tag') ?? '',
    project: params.get('project') ?? '',
    page,
  };
}

export function serializeArticleFilters(filters: ArticleFilters): string {
  const params = new URLSearchParams();
  if (filters.category) {
    params.set('category', filters.category);
  }
  if (filters.tag) {
    params.set('tag', filters.tag);
  }
  if (filters.project) {
    params.set('project', filters.project);
  }
  if (filters.page > 1) {
    params.set('page', String(filters.page));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function activeFilterCount(filters: ArticleFilters): number {
  return [filters.category, filters.tag, filters.project].filter(Boolean).length;
}

export function localArticleMatch(
  title: string,
  summary: string,
  query: string,
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return title.toLowerCase().includes(needle) || summary.toLowerCase().includes(needle);
}
