export type ArticleStatus = 'DRAFT' | 'PUBLISHED' | 'OFFLINE';
export type ProjectStatus = 'IDEA' | 'BUILDING' | 'LAUNCHED' | 'ARCHIVED';
export type SocialPlatform = 'XIAOHONGSHU' | 'GITHUB' | 'EMAIL';

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiEnvelope<T> {
  code: string;
  message: string;
  data: T;
  requestId: string;
  errors?: FieldError[];
}

export interface PageResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface TagSummary {
  id: string;
  name: string;
  slug: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  slug: string;
  summary: string;
  coverUrl: string | null;
  status: ProjectStatus;
}

export interface ProjectPublic {
  id: string;
  name: string;
  slug: string;
  summary: string;
  coverUrl: string | null;
  productUrl: string | null;
  githubUrl: string | null;
  techStack: string[];
  status: ProjectStatus;
  isFeatured: boolean;
  sortOrder: number;
  launchedAt: string | null;
  articleCount: number;
}

export interface ArticleNav {
  id: string;
  title: string;
  slug: string;
  publishedAt: string;
}

export interface ArticleListItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverUrl: string | null;
  isFeatured: boolean;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  category: CategorySummary | null;
  tags: TagSummary[];
  projects: ProjectSummary[];
}

export interface ArticleDetail extends ArticleListItem {
  contentMarkdown: string;
  createdAt: string;
  projects: ProjectPublic[];
  previousArticle: ArticleNav | null;
  nextArticle: ArticleNav | null;
}

export interface CategoryPublic {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  articleCount: number;
}

export interface TagPublic {
  id: string;
  name: string;
  slug: string;
  articleCount: number;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  value: string;
  url: string | null;
  isVisible: boolean;
  sortOrder: number;
}

export interface SiteProfile {
  id: string;
  siteName: string;
  displayName: string;
  tagline: string;
  bio: string;
  avatarUrl: string | null;
  aboutMarkdown: string;
  seoDescription: string;
  socialLinks: SocialLink[];
  createdAt: string;
  updatedAt: string;
}

export interface CsrfPayload {
  token: string;
  headerName: string;
  parameterName: string;
}

export interface AdminMe {
  id: string;
  username: string;
  lastLoginAt: string | null;
}

export interface ArticleAdminListItem {
  id: string;
  title: string;
  slug: string | null;
  status: ArticleStatus;
  isFeatured: boolean;
  category: CategorySummary | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleAdminDetail {
  id: string;
  title: string;
  slug: string | null;
  summary: string | null;
  contentMarkdown: string | null;
  coverUrl: string | null;
  categoryId: string | null;
  tagIds: string[];
  projectIds: string[];
  status: ArticleStatus;
  isFeatured: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleWriteRequest {
  title: string;
  slug?: string | null;
  summary?: string | null;
  contentMarkdown?: string | null;
  coverUrl?: string | null;
  categoryId?: string | null;
  tagIds?: string[];
  projectIds?: string[];
  isFeatured?: boolean;
}

export interface ProjectAdmin {
  id: string;
  name: string;
  slug: string;
  summary: string;
  coverUrl: string | null;
  productUrl: string | null;
  githubUrl: string | null;
  techStack: string[];
  status: ProjectStatus;
  isVisible: boolean;
  isFeatured: boolean;
  sortOrder: number;
  launchedAt: string | null;
  createdAt: string;
  updatedAt: string;
  articleCount: number;
}

export interface ProjectWriteRequest {
  name: string;
  slug: string;
  summary: string;
  coverUrl?: string | null;
  productUrl?: string | null;
  githubUrl?: string | null;
  techStack?: string[];
  status: ProjectStatus;
  isVisible: boolean;
  isFeatured: boolean;
  sortOrder: number;
  launchedAt?: string | null;
}

export interface CategoryAdmin {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  articleCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TagAdmin {
  id: string;
  name: string;
  slug: string;
  articleCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface UploadResult {
  url: string;
  width: number;
  height: number;
  size: number;
  mimeType: string;
}

export interface ProfileWriteRequest {
  siteName: string;
  displayName: string;
  tagline: string;
  bio: string;
  avatarUrl: string | null;
  aboutMarkdown: string;
  seoDescription: string;
  socialLinks: Array<{
    id?: string;
    platform: SocialPlatform;
    label: string;
    value: string;
    url: string | null;
    isVisible: boolean;
    sortOrder: number;
  }>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string | null;
  readonly errors: FieldError[];

  constructor(options: {
    status: number;
    code: string;
    message: string;
    requestId?: string | null;
    errors?: FieldError[];
  }) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.requestId = options.requestId ?? null;
    this.errors = options.errors ?? [];
  }
}
