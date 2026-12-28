import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PublicLayout } from '../src/components/PublicLayout';
import { PUBLIC_SHOW_SOCIAL_LINKS } from '../src/config/features';
import { ProfileProvider } from '../src/context/ProfileContext';
import { ToastProvider } from '../src/context/ToastContext';
import { AboutPage } from '../src/pages/AboutPage';
import { ArticleDetailPage } from '../src/pages/ArticleDetailPage';
import { HomePage } from '../src/pages/HomePage';
import { DEFAULT_ABOUT_MARKDOWN, DEFAULT_TAGLINE } from '../src/lib/profileCopy';

const PLACEHOLDER =
  '这里是 lucas.shao 的个人站点。公开资料可在后台「站点资料」中更新。';

const placeholderProfile = {
  id: '01SITEPROFILEDEFAULT000001',
  siteName: 'lucas.shao',
  displayName: '卢卡斯少',
  tagline: PLACEHOLDER,
  bio: PLACEHOLDER,
  avatarUrl: null,
  aboutMarkdown: PLACEHOLDER,
  seoDescription: '卢卡斯少个人博客与产品作品集。',
  socialLinks: [
    {
      id: 's1',
      platform: 'XIAOHONGSHU',
      label: '小红书',
      value: '待配置',
      url: null,
      isVisible: true,
      sortOrder: 10,
    },
    {
      id: 's2',
      platform: 'GITHUB',
      label: 'GitHub',
      value: 'lucas-shao',
      url: 'https://github.com/lucas-shao',
      isVisible: true,
      sortOrder: 20,
    },
    {
      id: 's3',
      platform: 'EMAIL',
      label: '邮箱',
      value: 'hello@example.com',
      url: 'mailto:hello@example.com',
      isVisible: true,
      sortOrder: 30,
    },
  ],
  createdAt: '2026-12-20T00:00:00+08:00',
  updatedAt: '2026-12-20T00:00:00+08:00',
};

const customAboutProfile = {
  ...placeholderProfile,
  tagline: '独立作者',
  bio: '自定义简介',
  aboutMarkdown: '这是后台填写的真实长介绍，用来覆盖默认关于正文。',
  avatarUrl: '/uploads/custom-avatar.png',
};

const articleDetail = {
  id: 'a1',
  title: '从想法到上线',
  slug: 'from-idea-to-launch',
  summary: '一篇示例文章',
  coverUrl: '/uploads/cover.png',
  isFeatured: true,
  publishedAt: '2026-12-20T00:00:00+08:00',
  updatedAt: '2026-12-20T00:00:00+08:00',
  readingTimeMinutes: 6,
  category: null,
  tags: [],
  projects: [],
  contentMarkdown: '正文第一段。\n\n![正文图](/uploads/inline.png)\n\n正文第二段。',
  createdAt: '2026-12-20T00:00:00+08:00',
  previousArticle: null,
  nextArticle: null,
};

function envelope(data: unknown) {
  return {
    ok: true,
    status: 200,
    headers: new Headers(),
    text: async () => JSON.stringify({ code: 'OK', message: 'OK', data, requestId: 'ui-test' }),
  };
}

function stubPublicApi(profile: unknown) {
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
        return envelope({ items: [], page: 1, pageSize: 3, total: 0, totalPages: 0 });
      }
      if (url.includes('/projects')) {
        return envelope([]);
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
              <Route path="/about" element={<AboutPage />} />
              <Route path="/articles/:slug" element={<ArticleDetailPage />} />
            </Route>
          </Routes>
        </ProfileProvider>
      </ToastProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('public UI redesign', () => {
  it('keeps social links hidden on the public site by default', () => {
    expect(PUBLIC_SHOW_SOCIAL_LINKS).toBe(false);
  });

  it('hides social and contact blocks on home, about, article detail and footer', async () => {
    stubPublicApi(placeholderProfile);

    const home = renderPublic('/');
    expect(await screen.findByRole('heading', { name: '卢卡斯少' })).toBeInTheDocument();
    expect(screen.queryByText('社交与联系')).not.toBeInTheDocument();
    expect(screen.queryByText('小红书')).not.toBeInTheDocument();
    expect(screen.queryByText('GitHub')).not.toBeInTheDocument();
    expect(screen.queryByText('邮箱')).not.toBeInTheDocument();
    expect(screen.queryByText('hello@example.com')).not.toBeInTheDocument();
    expect(screen.queryByText(/lucas\.shao/)).not.toBeInTheDocument();
    home.unmount();

    const about = renderPublic('/about');
    expect(await screen.findByRole('heading', { name: '卢卡斯少' })).toBeInTheDocument();
    expect(screen.queryByText('社交与联系')).not.toBeInTheDocument();
    expect(screen.queryByText('小红书')).not.toBeInTheDocument();
    about.unmount();

    renderPublic('/articles/from-idea-to-launch');
    expect(await screen.findByRole('heading', { name: '从想法到上线' })).toBeInTheDocument();
    expect(screen.queryByText('社交与联系')).not.toBeInTheDocument();
    expect(screen.queryByText('小红书')).not.toBeInTheDocument();
    expect(screen.queryByText('复制邮箱')).not.toBeInTheDocument();
  });

  it('shows the default pixel avatar on home when avatarUrl is empty', async () => {
    stubPublicApi(placeholderProfile);
    const { container } = renderPublic('/');
    expect(await screen.findByRole('heading', { name: '卢卡斯少' })).toBeInTheDocument();
    const avatar = container.querySelector('img.avatar');
    expect(avatar).toHaveAttribute('src', '/avatar.jpg');
    expect(avatar).toHaveAttribute('decoding', 'async');
    expect(avatar).toHaveClass('avatar-pixelated');
    expect(container.querySelector('source')).toHaveAttribute('srcset', '/avatar.webp');
  });

  it('marks article cover and body images for async decoding', async () => {
    stubPublicApi(placeholderProfile);
    const { container } = renderPublic('/articles/from-idea-to-launch');
    expect(await screen.findByRole('heading', { name: '从想法到上线' })).toBeInTheDocument();
    const cover = container.querySelector('img.article-cover');
    expect(cover).toHaveAttribute('src', '/uploads/cover.png');
    expect(cover).toHaveAttribute('alt', '从想法到上线');
    expect(cover).toHaveAttribute('decoding', 'async');
    expect(cover).toHaveAttribute('fetchpriority', 'high');
    expect(cover).toHaveAttribute('width', '1200');
    expect(cover).toHaveAttribute('height', '630');
    const bodyImage = container.querySelector('.markdown-figure img');
    expect(bodyImage).toHaveAttribute('src', '/uploads/inline.png');
    expect(bodyImage).toHaveAttribute('loading', 'lazy');
    expect(bodyImage).toHaveAttribute('decoding', 'async');
  });

  it('replaces placeholder about copy with the default essay', async () => {
    stubPublicApi(placeholderProfile);
    renderPublic('/about');
    expect(await screen.findByText(DEFAULT_TAGLINE)).toBeInTheDocument();
    expect(await screen.findByText(/用 AI 打造实用的互联网产品/)).toBeInTheDocument();
    expect(screen.getByText(/踩坑复盘/)).toBeInTheDocument();
    expect(screen.getByText(/Agent 团队协同/)).toBeInTheDocument();
    expect(screen.queryByText(/公开资料可在后台/)).not.toBeInTheDocument();
    expect(screen.queryByText(/站点资料/)).not.toBeInTheDocument();
    expect(screen.queryByText(PLACEHOLDER)).not.toBeInTheDocument();
    expect(DEFAULT_ABOUT_MARKDOWN).toContain('一人公司');
  });

  it('renders custom about markdown from admin instead of the default essay', async () => {
    stubPublicApi(customAboutProfile);
    const { container } = renderPublic('/about');
    expect(await screen.findByText('这是后台填写的真实长介绍，用来覆盖默认关于正文。')).toBeInTheDocument();
    expect(screen.getByText('独立作者')).toBeInTheDocument();
    expect(screen.queryByText(/Agent 团队协同/)).not.toBeInTheDocument();
    expect(container.querySelector('img.avatar')).toHaveAttribute('src', '/uploads/custom-avatar.png');
  });
});
