import { apiRequest } from './client';
import type {
  ArticleDetail,
  ArticleListItem,
  CategoryPublic,
  PageResult,
  ProjectPublic,
  SiteProfile,
  TagPublic,
} from './types';

export interface ArticleListQuery {
  page?: number;
  pageSize?: number;
  category?: string;
  tag?: string;
  project?: string;
  featured?: boolean;
}

export function getProfile(signal?: AbortSignal): Promise<SiteProfile> {
  return apiRequest<SiteProfile>('/profile', { signal });
}

export function listArticles(
  query: ArticleListQuery = {},
  signal?: AbortSignal,
): Promise<PageResult<ArticleListItem>> {
  return apiRequest<PageResult<ArticleListItem>>('/articles', {
    signal,
    query: {
      page: query.page,
      pageSize: query.pageSize,
      category: query.category,
      tag: query.tag,
      project: query.project,
      featured: query.featured ? true : undefined,
    },
  });
}

export function getArticle(slug: string, signal?: AbortSignal): Promise<ArticleDetail> {
  return apiRequest<ArticleDetail>(`/articles/${encodeURIComponent(slug)}`, { signal });
}

export function listCategories(signal?: AbortSignal): Promise<CategoryPublic[]> {
  return apiRequest<CategoryPublic[]>('/categories', { signal });
}

export function listTags(signal?: AbortSignal): Promise<TagPublic[]> {
  return apiRequest<TagPublic[]>('/tags', { signal });
}

export function listProjects(
  query: { featured?: boolean; limit?: number } = {},
  signal?: AbortSignal,
): Promise<ProjectPublic[]> {
  return apiRequest<ProjectPublic[]>('/projects', {
    signal,
    query: {
      featured: query.featured ? true : undefined,
      limit: query.limit,
    },
  });
}
