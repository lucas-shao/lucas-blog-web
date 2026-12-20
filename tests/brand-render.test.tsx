import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PublicLayout } from '../src/components/PublicLayout';
import { ProfileProvider } from '../src/context/ProfileContext';
import { ToastProvider } from '../src/context/ToastContext';
import { HomePage } from '../src/pages/HomePage';

const legacyProfile = {
  id: '01SITEPROFILEDEFAULT000001',
  siteName: 'lucas.shao',
  displayName: '卢卡斯少',
  tagline: '一人公司 × AI 产品实战，记录从想法到上线的全过程。',
  bio: '独立开发者，持续用 AI 打造真实产品，并公开记录实践过程。',
  avatarUrl: null,
  aboutMarkdown: '关于正文',
  seoDescription: '卢卡斯少个人博客与产品作品集。',
  socialLinks: [],
  createdAt: '2026-12-20T00:00:00+08:00',
  updatedAt: '2026-12-20T00:00:00+08:00',
};

function envelope(data: unknown) {
  return {
    ok: true,
    status: 200,
    headers: new Headers(),
    text: async () => JSON.stringify({ code: 'OK', message: 'OK', data, requestId: 'brand-test' }),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('legacy profile brand rendering', () => {
  it('renders 卢卡斯少 in nav, hero and SEO title when API still returns lucas.shao', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/profile')) {
          return envelope(legacyProfile);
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

    render(
      <MemoryRouter>
        <ToastProvider>
          <ProfileProvider>
            <PublicLayout />
            <HomePage />
          </ProfileProvider>
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: '卢卡斯少' })).toBeInTheDocument();
    expect(screen.getAllByText('卢卡斯少').length).toBeGreaterThan(0);
    expect(screen.queryByText(/lucas\.shao/)).not.toBeInTheDocument();
    expect(document.title).toContain('卢卡斯少');
    expect(document.title).not.toContain('lucas.shao');
  });
});
