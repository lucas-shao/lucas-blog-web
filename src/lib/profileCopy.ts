import { isLegacyBrandValue } from './brand';

export const DEFAULT_TAGLINE = '一人公司实践者 · 用 AI 打造实用互联网产品';

export const DEFAULT_BIO =
  '用 AI 打造实用互联网产品，并公开记录从想法到上线的研发与复盘。';

export const DEFAULT_ABOUT_MARKDOWN = `我在做一人公司：用 AI 打造实用的互联网产品。

这个站点公开记录从想法到上线的产品研发，以及过程中的踩坑复盘。

我也在持续打磨一人公司里的 Agent 团队协同，让想法更快变成可用的产品。`;

const PLACEHOLDER_MARKERS = [
  '公开资料可在后台',
  '站点资料',
  'lucas.shao 的个人站点',
  '这里是 lucas.shao',
  'lucas.shao的个人站点',
];

export function isPlaceholderCopy(value: string | null | undefined): boolean {
  const text = value?.trim() ?? '';
  if (!text) {
    return true;
  }
  if (isLegacyBrandValue(text) && text.length < 80) {
    return true;
  }
  return PLACEHOLDER_MARKERS.some((marker) => text.includes(marker));
}

export function resolveTagline(tagline?: string | null): string {
  if (isPlaceholderCopy(tagline)) {
    return DEFAULT_TAGLINE;
  }
  return tagline!.trim();
}

export function resolveBio(bio?: string | null): string {
  if (isPlaceholderCopy(bio)) {
    return DEFAULT_BIO;
  }
  return bio!.trim();
}

export type AboutBody =
  | { kind: 'markdown'; markdown: string }
  | { kind: 'plain'; text: string };

export function resolveAboutBody(input: {
  aboutMarkdown?: string | null;
  bio?: string | null;
}): AboutBody {
  const aboutMarkdown = input.aboutMarkdown?.trim() ?? '';
  if (aboutMarkdown && !isPlaceholderCopy(aboutMarkdown)) {
    return { kind: 'markdown', markdown: aboutMarkdown };
  }

  const bio = input.bio?.trim() ?? '';
  if (bio && !isPlaceholderCopy(bio)) {
    return { kind: 'plain', text: bio };
  }

  return { kind: 'markdown', markdown: DEFAULT_ABOUT_MARKDOWN };
}
