import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  applySeo,
  blogPostingJsonLd,
  breadcrumbJsonLd,
  clearArticleMeta,
  clearJsonLd,
  collectSameAs,
  personJsonLd,
  profilePageJsonLd,
  websiteJsonLd,
} from '../src/lib/seo';

function jsonLdScripts(): HTMLScriptElement[] {
  return [...document.head.querySelectorAll('script[data-seo-jsonld="true"]')] as HTMLScriptElement[];
}

function metaContents(selector: string): string[] {
  return [...document.head.querySelectorAll(selector)].map((node) => node.getAttribute('content') ?? '');
}

afterEach(() => {
  clearJsonLd();
  clearArticleMeta();
  document.head.querySelector('meta[property="og:site_name"]')?.remove();
  document.head.querySelector('meta[property="og:locale"]')?.remove();
});

describe('static SEO files', () => {
  it('declares an absolute sitemap URL in robots.txt', () => {
    const robots = readFileSync(resolve('public/robots.txt'), 'utf8');
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /admin/');
    expect(robots).toContain('Sitemap: https://lucasshao.com/sitemap.xml');
    expect(robots).not.toMatch(/Sitemap:\s*\/sitemap\.xml/);
  });

  it('exposes the RSS alternate discovery link in index.html', () => {
    const html = readFileSync(resolve('index.html'), 'utf8');
    expect(html).toContain(
      '<link rel="alternate" type="application/rss+xml" title="卢卡斯少" href="https://lucasshao.com/rss.xml" />',
    );
  });
});

describe('applySeo structured data and Open Graph', () => {
  it('injects extended OG tags, article meta, and JSON-LD', () => {
    applySeo({
      title: '从想法到上线 | 卢卡斯少',
      description: '一篇示例文章',
      canonicalPath: '/articles/from-idea-to-launch',
      type: 'article',
      siteName: '卢卡斯少',
      article: {
        publishedTime: '2026-12-20T00:00:00+08:00',
        modifiedTime: '2026-12-21T00:00:00+08:00',
        author: 'Lucas Shao',
        tags: ['AI', '产品'],
      },
      jsonLd: [
        blogPostingJsonLd({
          title: '从想法到上线',
          description: '一篇示例文章',
          slug: 'from-idea-to-launch',
          datePublished: '2026-12-20T00:00:00+08:00',
          dateModified: '2026-12-21T00:00:00+08:00',
          tags: ['AI', '产品'],
        }),
        breadcrumbJsonLd('从想法到上线', 'from-idea-to-launch'),
      ],
    });

    expect(document.head.querySelector('meta[property="og:site_name"]')).toHaveAttribute(
      'content',
      '卢卡斯少',
    );
    expect(document.head.querySelector('meta[property="og:locale"]')).toHaveAttribute('content', 'zh_CN');
    expect(document.head.querySelector('meta[property="article:published_time"]')).toHaveAttribute(
      'content',
      '2026-12-20T00:00:00+08:00',
    );
    expect(document.head.querySelector('meta[property="article:modified_time"]')).toHaveAttribute(
      'content',
      '2026-12-21T00:00:00+08:00',
    );
    expect(document.head.querySelector('meta[property="article:author"]')).toHaveAttribute(
      'content',
      'Lucas Shao',
    );
    expect(metaContents('meta[property="article:tag"]')).toEqual(['AI', '产品']);

    const payloads = jsonLdScripts().map((script) => JSON.parse(script.textContent ?? '{}') as Record<string, unknown>);
    expect(payloads).toHaveLength(2);
    expect(payloads[0]?.['@type']).toBe('BlogPosting');
    expect(payloads[0]?.headline).toBe('从想法到上线');
    expect(payloads[0]?.inLanguage).toBe('zh-CN');
    expect(payloads[1]?.['@type']).toBe('BreadcrumbList');
  });

  it('replaces JSON-LD and removes article tags when leaving an article page', () => {
    applySeo({
      title: '从想法到上线 | 卢卡斯少',
      description: '一篇示例文章',
      canonicalPath: '/articles/from-idea-to-launch',
      type: 'article',
      article: {
        publishedTime: '2026-12-20T00:00:00+08:00',
        modifiedTime: '2026-12-21T00:00:00+08:00',
        tags: ['AI'],
      },
      jsonLd: blogPostingJsonLd({
        title: '从想法到上线',
        description: '一篇示例文章',
        slug: 'from-idea-to-launch',
        datePublished: '2026-12-20T00:00:00+08:00',
        dateModified: '2026-12-21T00:00:00+08:00',
      }),
    });

    applySeo({
      title: '卢卡斯少 · 一人公司实践者',
      description: '首页描述',
      canonicalPath: '/',
      jsonLd: [
        websiteJsonLd({ description: '首页描述' }),
        personJsonLd({ sameAs: collectSameAs([]) }),
      ],
    });

    expect(document.head.querySelector('meta[property="article:published_time"]')).toBeNull();
    expect(document.head.querySelector('meta[property="article:tag"]')).toBeNull();
    const payloads = jsonLdScripts().map((script) => JSON.parse(script.textContent ?? '{}') as Record<string, unknown>);
    expect(payloads.map((item) => item['@type'])).toEqual(['WebSite', 'Person']);
    expect(payloads[0]?.url).toBe('https://lucasshao.com');
    expect(payloads[1]?.alternateName).toBe('Lucas Shao');
    expect(payloads[1]?.sameAs).toEqual(['https://github.com/lucas-shao']);
  });

  it('clears JSON-LD on noindex routes such as 404 and admin', () => {
    applySeo({
      title: '关于 | 卢卡斯少',
      description: '关于页',
      canonicalPath: '/about',
      jsonLd: profilePageJsonLd({ description: '关于页' }),
    });
    expect(jsonLdScripts()).toHaveLength(1);

    applySeo({
      title: '页面不存在 | 卢卡斯少',
      description: '页面不存在或已下线',
      canonicalPath: '/404',
      noindex: true,
    });

    expect(jsonLdScripts()).toHaveLength(0);
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );
  });

  it('defaults og:site_name to 卢卡斯少', () => {
    applySeo({
      title: '文章 | 卢卡斯少',
      description: '阅读文章',
      canonicalPath: '/articles',
    });
    expect(document.head.querySelector('meta[property="og:site_name"]')).toHaveAttribute(
      'content',
      '卢卡斯少',
    );
  });
});
