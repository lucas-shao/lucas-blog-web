import type { ArticleStatus, ProjectStatus } from '../api/types';
import { ARTICLE_STATUS_LABEL, PROJECT_STATUS_LABEL } from '../lib/labels';

export function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{ARTICLE_STATUS_LABEL[status]}</span>;
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{PROJECT_STATUS_LABEL[status]}</span>;
}
