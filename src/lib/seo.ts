export interface SeoInput {
  title: string;
  description: string;
  canonicalPath: string;
  image?: string | null;
  noindex?: boolean;
  type?: 'website' | 'article';
}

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

export function applySeo(input: SeoInput): void {
  document.title = input.title;
  const canonical = absoluteUrl(input.canonicalPath);
  const image = absoluteUrl(input.image || '/og-default.png');

  upsertMeta('meta[name="description"]', { name: 'description', content: input.description });
  upsertMeta('link[rel="canonical"]', { rel: 'canonical', href: canonical });
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: input.title });
  upsertMeta('meta[property="og:description"]', { property: 'og:description', content: input.description });
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
  upsertMeta('meta[property="og:image"]', { property: 'og:image', content: image });
  upsertMeta('meta[property="og:type"]', { property: 'og:type', content: input.type ?? 'website' });
  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: input.title });
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: input.description });
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: image });

  if (input.noindex) {
    upsertMeta('meta[name="robots"]', { name: 'robots', content: 'noindex, nofollow' });
  } else {
    const robots = document.head.querySelector('meta[name="robots"]');
    robots?.remove();
  }
}

export function brandFullName(siteName = 'lucas.shao', displayName = '卢卡斯少'): string {
  return `${siteName} / ${displayName}`;
}
