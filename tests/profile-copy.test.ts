import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ABOUT_MARKDOWN,
  DEFAULT_BIO,
  DEFAULT_TAGLINE,
  isPlaceholderCopy,
  resolveAboutBody,
  resolveBio,
  resolveTagline,
} from '../src/lib/profileCopy';

const PLACEHOLDER =
  '这里是 lucas.shao 的个人站点。公开资料可在后台「站点资料」中更新。';

describe('placeholder profile copy', () => {
  it('detects empty values and legacy admin placeholder text', () => {
    expect(isPlaceholderCopy('')).toBe(true);
    expect(isPlaceholderCopy(null)).toBe(true);
    expect(isPlaceholderCopy(PLACEHOLDER)).toBe(true);
    expect(isPlaceholderCopy('公开资料可在后台更新')).toBe(true);
    expect(isPlaceholderCopy('请到站点资料里修改')).toBe(true);
    expect(isPlaceholderCopy('这是一段真实的关于介绍，记录一人公司实践。')).toBe(false);
  });

  it('uses the default about essay when markdown and bio are placeholders', () => {
    expect(resolveAboutBody({ aboutMarkdown: PLACEHOLDER, bio: PLACEHOLDER })).toEqual({
      kind: 'markdown',
      markdown: DEFAULT_ABOUT_MARKDOWN,
    });
    expect(resolveAboutBody({ aboutMarkdown: '', bio: '' })).toEqual({
      kind: 'markdown',
      markdown: DEFAULT_ABOUT_MARKDOWN,
    });
  });

  it('keeps custom about markdown written in admin', () => {
    const custom = '这是管理员后来写下的长介绍，专门讲产品研发节奏。';
    expect(resolveAboutBody({ aboutMarkdown: custom, bio: PLACEHOLDER })).toEqual({
      kind: 'markdown',
      markdown: custom,
    });
  });

  it('falls back tagline and bio when they still contain placeholder copy', () => {
    expect(resolveTagline(PLACEHOLDER)).toBe(DEFAULT_TAGLINE);
    expect(resolveBio(PLACEHOLDER)).toBe(DEFAULT_BIO);
    expect(resolveTagline('一人公司实践者 · 用 AI 打造实用互联网产品')).toBe(
      '一人公司实践者 · 用 AI 打造实用互联网产品',
    );
  });
});
