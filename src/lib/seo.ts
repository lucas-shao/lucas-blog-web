import type { SocialLink } from '../api/types';
import { BRAND_NAME } from './brand';

export const SITE_ORIGIN = 'https://lucasshao.com';
export const SITE_LOCALE = 'zh_CN';
export const SITE_LANGUAGE = 'zh-CN';
export const PERSON_ALTERNATE_NAME = 'Lucas Shao';
export const DEFAULT_GITHUB_URL = 'https://github.com/lucas-shao';

export type JsonLd = Record<string, unknown>;

export interface SeoArticleMeta {
  publishedTime?: string | null;
  modifiedTime?: string | null;
  author?: string | null;
  tags?: string[];
}

export interface SeoInput {
  title: string;
  description: string;
  canonicalPath: string;
  image?: string | null;
  noindex?: boolean;
  type?: 'website' | 'article';
  siteName?: string;
  article?: SeoArticleMeta | null;
  jsonLd?: JsonLd | JsonLd[] | null;
}

const ARTICLE_META_PROPERTIES = [
  'article:published_time',
  'article:modified_time',
  'article:author',
  'article:tag',
] as const;

function upsertMeta(selector: string, attributes: Record<string, string>): void {
  let element = document.head.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
  if (!element) {
    if (selector.startsWith('link')) {
      element = document.createElement('link');
    } else {
      element = document.createElement('meta');
    }
    document.head.appendChild(element);
  }
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value);
  }
}

function removeNodes(selector: string): void {
  document.head.querySelectorAll(selector).forEach((node) => node.remove());
}

function appendMeta(attributes: Record<string, string>): void {
  const element = document.createElement('meta');
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value);
  }
  document.head.appendChild(element);
}

export function siteOrigin(): string {
  const configured = import.meta.env.VITE_SITE_ORIGIN?.replace(/\/$/, '');
  if (configured) {
    return configured;
  }
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const origin = siteOrigin();
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

export function canonicalSiteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  if (path === '/' || path === '') {
    return `${SITE_ORIGIN}/`;
  }
  return `${SITE_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
}

export function resolveSiteName(siteName?: string | null): string {
  const trimmed = siteName?.trim() ?? '';
  return trimmed || BRAND_NAME;
}

function isPlaceholderSocialValue(value: string | null | undefined): boolean {
  const text = value?.trim() ?? '';
  if (!text) {
    return true;
  }
  return text === '待配置' || /placeholder/i.test(text);
}

export function collectSameAs(links?: SocialLink[] | null): string[] {
  const urls = new Set<string>([DEFAULT_GITHUB_URL]);
  for (const link of links ?? []) {
    const candidate = link.url?.trim() ?? '';
    if (!/^https?:\/\//i.test(candidate)) {
      continue;
    }
    if (isPlaceholderSocialValue(link.value) || isPlaceholderSocialValue(candidate)) {
      continue;
    }
    urls.add(candidate);
  }
  return [...urls];
}

export function personJsonLd(options?: {
  name?: string;
  sameAs?: string[];
  image?: string | null;
  description?: string | null;
}): JsonLd {
  const name = resolveSiteName(options?.name);
  const person: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    alternateName: PERSON_ALTERNATE_NAME,
    url: canonicalSiteUrl('/'),
    sameAs: options?.sameAs?.length ? options.sameAs : [DEFAULT_GITHUB_URL],
  };
  if (options?.image) {
    person.image = canonicalSiteUrl(options.image);
  }
  if (options?.description) {
    person.description = options.description;
  }
  return person;
}

export function websiteJsonLd(options: { name?: string; description: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: resolveSiteName(options.name),
    url: canonicalSiteUrl('/').replace(/\/$/, ''),
    inLanguage: SITE_LANGUAGE,
    description: options.description,
  };
}

export function profilePageJsonLd(options: {
  name?: string;
  description: string;
  sameAs?: string[];
  image?: string | null;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonicalSiteUrl('/about'),
    inLanguage: SITE_LANGUAGE,
    name: resolveSiteName(options.name),
    description: options.description,
    mainEntity: personJsonLd({
      name: options.name,
      sameAs: options.sameAs,
      image: options.image,
      description: options.description,
    }),
  };
}

export function blogPostingJsonLd(options: {
  title: string;
  description: string;
  slug: string;
  image?: string | null;
  datePublished: string;
  dateModified: string;
  tags?: string[];
  authorName?: string;
}): JsonLd {
  const url = canonicalSiteUrl(`/articles/${options.slug}`);
  const authorName = resolveSiteName(options.authorName);
  const posting: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: options.title,
    description: options.description,
    image: canonicalSiteUrl(options.image || '/og-default.png'),
    datePublished: options.datePublished,
    dateModified: options.dateModified,
    author: {
      '@type': 'Person',
      name: authorName,
      alternateName: PERSON_ALTERNATE_NAME,
      url: canonicalSiteUrl('/').replace(/\/$/, ''),
    },
    publisher: {
      '@type': 'Person',
      name: authorName,
      alternateName: PERSON_ALTERNATE_NAME,
      url: canonicalSiteUrl('/').replace(/\/$/, ''),
    },
    mainEntityOfPage: url,
    inLanguage: SITE_LANGUAGE,
  };
  if (options.tags && options.tags.length > 0) {
    posting.keywords = options.tags.join(', ');
  }
  return posting;
}

export function breadcrumbJsonLd(articleTitle: string, slug: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: '首页',
        item: canonicalSiteUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: '文章',
        item: canonicalSiteUrl('/articles'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: articleTitle,
        item: canonicalSiteUrl(`/articles/${slug}`),
      },
    ],
  };
}

function applyArticleMeta(article?: SeoArticleMeta | null): void {
  for (const property of ARTICLE_META_PROPERTIES) {
    removeNodes(`meta[property="${property}"]`);
  }
  if (!article) {
    return;
  }
  if (article.publishedTime) {
    appendMeta({ property: 'article:published_time', content: article.publishedTime });
  }
  if (article.modifiedTime) {
    appendMeta({ property: 'article:modified_time', content: article.modifiedTime });
  }
  appendMeta({
    property: 'article:author',
    content: article.author?.trim() || PERSON_ALTERNATE_NAME,
  });
  for (const tag of article.tags ?? []) {
    const name = tag.trim();
    if (name) {
      appendMeta({ property: 'article:tag', content: name });
    }
  }
}

export function clearJsonLd(): void {
  removeNodes('script[data-seo-jsonld="true"]');
}

export function clearArticleMeta(): void {
  for (const property of ARTICLE_META_PROPERTIES) {
    removeNodes(`meta[property="${property}"]`);
  }
}

function applyJsonLd(jsonLd?: JsonLd | JsonLd[] | null): void {
  clearJsonLd();
  const items = !jsonLd ? [] : Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  for (const item of items) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-seo-jsonld', 'true');
    script.textContent = JSON.stringify(item);
    document.head.appendChild(script);
  }
}

export function applySeo(input: SeoInput): void {
  document.title = input.title;
  const canonical = absoluteUrl(input.canonicalPath);
  const image = absoluteUrl(input.image || '/og-default.png');
  const siteName = resolveSiteName(input.siteName);

  upsertMeta('meta[name="description"]', { name: 'description', content: input.description });
  upsertMeta('link[rel="canonical"]', { rel: 'canonical', href: canonical });
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: input.title });
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: input.description });
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
  upsertMeta('meta[property="og:image"]', { property: 'og:image', content: image });
  upsertMeta('meta[property="og:type"]', { property: 'og:type', content: input.type ?? 'website' });
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: siteName });
  upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: SITE_LOCALE });
  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: input.title });
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: input.description });
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: image });

  applyArticleMeta(input.type === 'article' ? input.article : null);
  applyJsonLd(input.noindex ? null : input.jsonLd);

  if (input.noindex) {
    upsertMeta('meta[name="robots"]', { name: 'robots', content: 'noindex, nofollow' });
  } else {
    const robots = document.head.querySelector('meta[name="robots"]');
    robots?.remove();
  }
}

export { BRAND_NAME, resolveBrandName, resolveBrandNameFromProfile } from './brand';
