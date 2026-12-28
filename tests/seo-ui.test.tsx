import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PublicLayout } from '../src/components/PublicLayout';
import { ProfileProvider } from '../src/context/ProfileContext';
import { ToastProvider } from '../src/context/ToastContext';
import { useSeo } from '../src/hooks/useSeo';
import { ProjectCard } from '../src/components/ProjectCard';
import { ArticleDetailPage } from '../src/pages/ArticleDetailPage';
import { ArticlesPage } from '../src/pages/ArticlesPage';
import { HomePage } from '../src/pages/HomePage';
import { NotFoundPage } from '../src/pages/NotFoundPage';
import { ShowcasePage } from '../src/pages/ShowcasePage';
import type { ProjectPublic } from '../src/api/types';
import { blogPostingJsonLd } from '../src/lib/seo';

const profile = {
  id: '01SITEPROFILEDEFAULT000001',
  siteName: '卢卡斯少',
  displayName: '卢卡斯少',
  tagline: '一人公司实践者 · 用 AI 打造实用互联网产品',
  bio: '用 AI 打造实用互联网产品。',
  avatarUrl: null,
  aboutMarkdown: '关于正文',
  seoDescription: '卢卡斯少个人博客与产品作品集。',
  socialLinks: [
    {
      id: 's2',
      platform: 'GITHUB',
      label: 'GitHub',
      value: 'lucas-shao',
      url: 'https://github.com/lucas-shao',
      isVisible: true,
      sortOrder: 20,
    },
  ],
  createdAt: '2026-12-20T00:00:00+08:00',
  updatedAt: '2026-12-20T00:00:00+08:00',
};

const articleListItem = {
  id: 'a1',
  title: '从想法到上线',
  slug: 'from-idea-to-launch',
  summary: '一篇示例文章',
  coverUrl: '/uploads/cover.png',
  isFeatured: true,
  publishedAt: '2026-12-20T00:00:00+08:00',
  updatedAt: '2026-12-21T00:00:00+08:00',
  readingTimeMinutes: 6,
  category: { id: 'c1', name: '产品', slug: 'product' },
  tags: [
    { id: 't1', name: 'AI', slug: 'ai' },
    { id: 't2', name: '产品', slug: 'product-tag' },
  ],
  projects: [],
};

const articleDetail = {
  ...articleListItem,
  contentMarkdown: '正文第一段。\n\n![正文图](/uploads/inline.png)\n\n正文第二段。',
  createdAt: '2026-12-20T00:00:00+08:00',
  previousArticle: null,
  nextArticle: null,
};

const project: ProjectPublic = {
  id: 'p1',
  name: '示例作品',
  slug: 'demo-project',
  summary: '一个示例作品',
  coverUrl: '/uploads/project.png',
  productUrl: null,
  githubUrl: null,
  techStack: ['React'],
  status: 'BUILDING',
  isFeatured: true,
  sortOrder: 1,
  launchedAt: null,
  articleCount: 1,
};

function envelope(data: unknown) {
  return {
    ok: true,
    status: 200,
    headers: new Headers(),
    text: async () => JSON.stringify({ code: 'OK', message: 'OK', data, requestId: 'seo-ui' }),
  };
}

function stubPublicApi() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/profile')) {
        return envelope(profile);
      }
      if (url.includes('/articles/from-idea-to-launch')) {
        return envelope(articleDetail);
      }
      if (url.includes('/articles')) {
        return envelope({
          items: [articleListItem],
          page: 1,
          pageSize: 10,
          total: 1,
          totalPages: 1,
        });
      }
      if (url.includes('/categories') || url.includes('/tags')) {
        return envelope([]);
      }
      if (url.includes('/projects')) {
        return envelope([project]);
      }
      return envelope(null);
    }),
  );
}

function renderPublic(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <ProfileProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/articles" element={<ArticlesPage />} />
              <Route path="/articles/:slug" element={<ArticleDetailPage />} />
              <Route path="/showcase" element={<ShowcasePage />} />
              <Route path="/404" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ProfileProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

function SeoProbe({ title }: { title: string }) {
  useSeo({
    title,
    description: 'probe',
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
  return <div>{title}</div>;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SEO page UI', () => {
  it('uses h2 article titles on the articles list and keeps cover image attributes', async () => {
    stubPublicApi();
    const { container } = renderPublic('/articles');
    expect(await screen.findByRole('heading', { level: 1, name: '文章' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 2, name: '从想法到上线' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: '从想法到上线' })).not.toBeInTheDocument();
    const cover = container.querySelector('img.cover-thumb');
    expect(cover).toHaveAttribute('alt', '从想法到上线 封面');
    expect(cover).toHaveAttribute('loading', 'lazy');
    expect(cover).toHaveAttribute('decoding', 'async');
    expect(cover).toHaveAttribute('width', '160');
    expect(cover).toHaveAttribute('height', '96');
  });

  it('lazy-loads project cover images with alt text and reserved dimensions', () => {
    const { container } = render(
      <MemoryRouter>
        <ProjectCard project={project} />
      </MemoryRouter>,
    );
    const cover = container.querySelector('img.project-cover');
    expect(cover).toHaveAttribute('alt', '示例作品 封面');
    expect(cover).toHaveAttribute('loading', 'lazy');
    expect(cover).toHaveAttribute('decoding', 'async');
    expect(cover).toHaveAttribute('width', '640');
    expect(cover).toHaveAttribute('height', '180');
    expect(screen.getByRole('heading', { level: 3, name: '示例作品' })).toBeInTheDocument();
  });

  it('uses h2 project titles on the showcase page', async () => {
    stubPublicApi();
    renderPublic('/showcase');
    expect(await screen.findByRole('heading', { level: 1, name: '作品集' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 2, name: '示例作品' })).toBeInTheDocument();
  });

  it('keeps h3 titles on the homepage under section h2 headings', async () => {
    stubPublicApi();
    renderPublic('/');
    expect(await screen.findByRole('heading', { level: 2, name: '精选文章' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 3, name: '从想法到上线' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 2, name: '精选作品' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 3, name: '示例作品' })).toBeInTheDocument();
  });

  it('renders an accessible article breadcrumb and meaningful cover alt text', async () => {
    stubPublicApi();
    const { container } = renderPublic('/articles/from-idea-to-launch');
    expect(await screen.findByRole('heading', { name: '从想法到上线' })).toBeInTheDocument();
    const breadcrumb = screen.getByRole('navigation', { name: '面包屑' });
    expect(breadcrumb).toHaveTextContent('首页');
    expect(breadcrumb).toHaveTextContent('文章');
    expect(breadcrumb.querySelector('[aria-current="page"]')).toHaveTextContent('从想法到上线');
    expect(breadcrumb.querySelector('a[href="/"]')).toHaveTextContent('首页');
    expect(breadcrumb.querySelector('a[href="/articles"]')).toHaveTextContent('文章');
    const cover = container.querySelector('img.article-cover');
    expect(cover).toHaveAttribute('alt', '从想法到上线');
    expect(cover).toHaveAttribute('decoding', 'async');
    expect(cover).toHaveAttribute('fetchpriority', 'high');
    expect(cover).toHaveAttribute('width', '1200');
    expect(cover).toHaveAttribute('height', '630');
  });

  it('injects homepage JSON-LD and extended OG tags', async () => {
    stubPublicApi();
    renderPublic('/');
    expect(await screen.findByRole('heading', { name: '卢卡斯少' })).toBeInTheDocument();
    expect(document.head.querySelector('meta[property="og:site_name"]')).toHaveAttribute(
      'content',
      '卢卡斯少',
    );
    expect(document.head.querySelector('meta[property="og:locale"]')).toHaveAttribute('content', 'zh_CN');
    const payloads = [...document.head.querySelectorAll('script[data-seo-jsonld="true"]')].map(
      (script) => JSON.parse(script.textContent ?? '{}') as { '@type'?: string },
    );
    expect(payloads.map((item) => item['@type'])).toEqual(['WebSite', 'Person']);
  });

  it('cleans article JSON-LD and article meta when the hook unmounts', () => {
    const view = render(<SeoProbe title="article" />);
    expect(document.head.querySelector('script[data-seo-jsonld="true"]')).not.toBeNull();
    expect(document.head.querySelector('meta[property="article:tag"]')).toHaveAttribute('content', 'AI');
    view.unmount();
    expect(document.head.querySelector('script[data-seo-jsonld="true"]')).toBeNull();
    expect(document.head.querySelector('meta[property="article:tag"]')).toBeNull();
  });

  it('removes JSON-LD on the 404 page', async () => {
    stubPublicApi();
    const home = renderPublic('/');
    expect(await screen.findByRole('heading', { name: '卢卡斯少' })).toBeInTheDocument();
    expect(document.head.querySelector('script[data-seo-jsonld="true"]')).not.toBeNull();
    home.unmount();

    renderPublic('/404');
    expect(await screen.findByRole('heading', { name: '404' })).toBeInTheDocument();
    expect(document.head.querySelector('script[data-seo-jsonld="true"]')).toBeNull();
  });
});
