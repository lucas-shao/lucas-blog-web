import { describe, expect, it } from 'vitest';
import { parseArticleFilters, serializeArticleFilters } from '../src/lib/filters';

describe('article filter URL sync', () => {
  it('parses and serializes category, tag, project and page', () => {
    const parsed = parseArticleFilters('?category=ai-practice&tag=react&project=blog&page=2');
    expect(parsed).toEqual({
      category: 'ai-practice',
      tag: 'react',
      project: 'blog',
      page: 2,
    });
    expect(serializeArticleFilters(parsed)).toBe('?category=ai-practice&tag=react&project=blog&page=2');
  });

  it('omits empty filters and page 1', () => {
    expect(serializeArticleFilters({ category: '', tag: '', project: '', page: 1 })).toBe('');
  });
});
