import { preprocessUploadImage } from '../lib/imagePreprocess';
import { apiRequest, fetchCsrfToken } from './client';
import type {
  AdminMe,
  ArticleAdminDetail,
  ArticleAdminListItem,
  ArticleStatus,
  ArticleWriteRequest,
  CategoryAdmin,
  PageResult,
  ProfileWriteRequest,
  ProjectAdmin,
  ProjectWriteRequest,
  SiteProfile,
  TagAdmin,
  UploadResult,
} from './types';

export function bootstrapCsrf(): Promise<string> {
  return fetchCsrfToken(true);
}

export function login(username: string, password: string): Promise<AdminMe> {
  return apiRequest<AdminMe>('/admin/auth/login', {
    method: 'POST',
    admin: true,
    csrf: true,
    body: { username, password },
  });
}

export function getMe(signal?: AbortSignal): Promise<AdminMe> {
  return apiRequest<AdminMe>('/admin/auth/me', { admin: true, signal });
}

export function logout(): Promise<null> {
  return apiRequest<null>('/admin/auth/logout', {
    method: 'POST',
    admin: true,
    csrf: true,
  });
}

export function listAdminArticles(
  query: { status?: ArticleStatus; page?: number; pageSize?: number },
  signal?: AbortSignal,
): Promise<PageResult<ArticleAdminListItem>> {
  return apiRequest<PageResult<ArticleAdminListItem>>('/admin/articles', {
    admin: true,
    signal,
    query: {
      status: query.status,
      page: query.page,
      pageSize: query.pageSize,
    },
  });
}

export function createArticle(body: ArticleWriteRequest): Promise<ArticleAdminDetail> {
  return apiRequest<ArticleAdminDetail>('/admin/articles', {
    method: 'POST',
    admin: true,
    csrf: true,
    body,
  });
}

export function getAdminArticle(id: string, signal?: AbortSignal): Promise<ArticleAdminDetail> {
  return apiRequest<ArticleAdminDetail>(`/admin/articles/${encodeURIComponent(id)}`, {
    admin: true,
    signal,
  });
}

export function updateArticle(id: string, body: ArticleWriteRequest): Promise<ArticleAdminDetail> {
  return apiRequest<ArticleAdminDetail>(`/admin/articles/${encodeURIComponent(id)}`, {
    method: 'PUT',
    admin: true,
    csrf: true,
    body,
  });
}

export function publishArticle(id: string): Promise<ArticleAdminDetail> {
  return apiRequest<ArticleAdminDetail>(`/admin/articles/${encodeURIComponent(id)}/publish`, {
    method: 'POST',
    admin: true,
    csrf: true,
  });
}

export function offlineArticle(id: string): Promise<ArticleAdminDetail> {
  return apiRequest<ArticleAdminDetail>(`/admin/articles/${encodeURIComponent(id)}/offline`, {
    method: 'POST',
    admin: true,
    csrf: true,
  });
}

export function deleteArticle(id: string): Promise<null> {
  return apiRequest<null>(`/admin/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    admin: true,
    csrf: true,
  });
}

export function listAdminProjects(signal?: AbortSignal): Promise<ProjectAdmin[]> {
  return apiRequest<ProjectAdmin[]>('/admin/projects', { admin: true, signal });
}

export function createProject(body: ProjectWriteRequest): Promise<ProjectAdmin> {
  return apiRequest<ProjectAdmin>('/admin/projects', {
    method: 'POST',
    admin: true,
    csrf: true,
    body,
  });
}

export function getAdminProject(id: string, signal?: AbortSignal): Promise<ProjectAdmin> {
  return apiRequest<ProjectAdmin>(`/admin/projects/${encodeURIComponent(id)}`, {
    admin: true,
    signal,
  });
}

export function updateProject(id: string, body: ProjectWriteRequest): Promise<ProjectAdmin> {
  return apiRequest<ProjectAdmin>(`/admin/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    admin: true,
    csrf: true,
    body,
  });
}

export function listAdminCategories(signal?: AbortSignal): Promise<CategoryAdmin[]> {
  return apiRequest<CategoryAdmin[]>('/admin/categories', { admin: true, signal });
}

export function createCategory(body: {
  name: string;
  slug: string;
  sortOrder?: number;
}): Promise<CategoryAdmin> {
  return apiRequest<CategoryAdmin>('/admin/categories', {
    method: 'POST',
    admin: true,
    csrf: true,
    body,
  });
}

export function updateCategory(
  id: string,
  body: { name: string; slug: string; sortOrder?: number },
): Promise<CategoryAdmin> {
  return apiRequest<CategoryAdmin>(`/admin/categories/${encodeURIComponent(id)}`, {
    method: 'PUT',
    admin: true,
    csrf: true,
    body,
  });
}

export function deleteCategory(id: string): Promise<null> {
  return apiRequest<null>(`/admin/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    admin: true,
    csrf: true,
  });
}

export function listAdminTags(signal?: AbortSignal): Promise<TagAdmin[]> {
  return apiRequest<TagAdmin[]>('/admin/tags', { admin: true, signal });
}

export function createTag(body: { name: string; slug: string }): Promise<TagAdmin> {
  return apiRequest<TagAdmin>('/admin/tags', {
    method: 'POST',
    admin: true,
    csrf: true,
    body,
  });
}

export function updateTag(id: string, body: { name: string; slug: string }): Promise<TagAdmin> {
  return apiRequest<TagAdmin>(`/admin/tags/${encodeURIComponent(id)}`, {
    method: 'PUT',
    admin: true,
    csrf: true,
    body,
  });
}

export function deleteTag(id: string): Promise<null> {
  return apiRequest<null>(`/admin/tags/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    admin: true,
    csrf: true,
  });
}

export function getAdminProfile(signal?: AbortSignal): Promise<SiteProfile> {
  return apiRequest<SiteProfile>('/admin/profile', { admin: true, signal });
}

export function updateAdminProfile(body: ProfileWriteRequest): Promise<SiteProfile> {
  return apiRequest<SiteProfile>('/admin/profile', {
    method: 'PUT',
    admin: true,
    csrf: true,
    body,
  });
}

export async function uploadImage(file: File): Promise<UploadResult> {
  const prepared = await preprocessUploadImage(file);
  const formData = new FormData();
  formData.append('file', prepared);
  return apiRequest<UploadResult>('/admin/uploads/images', {
    method: 'POST',
    admin: true,
    csrf: true,
    formData,
  });
}
