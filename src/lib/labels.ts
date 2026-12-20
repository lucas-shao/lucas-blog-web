import type { ArticleStatus, ProjectStatus } from '../api/types';

export const ARTICLE_STATUS_LABEL: Record<ArticleStatus, string> = {
  DRAFT: '草稿',
  PUBLISHED: '已发布',
  OFFLINE: '已下线',
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  IDEA: '构思中',
  BUILDING: '开发中',
  LAUNCHED: '已上线',
  ARCHIVED: '已归档',
};

export function isHttpUrl(value: string | null | undefined): boolean {
  if (!value) {
    return false;
  }
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
