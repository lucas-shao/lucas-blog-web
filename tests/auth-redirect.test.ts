import { describe, expect, it } from 'vitest';
import { isSafeAdminRedirect } from '../src/lib/authRedirect';
import { isValidSlug } from '../src/lib/slug';

describe('admin auth redirect and editor validation', () => {
  it('only allows local /admin/** targets', () => {
    expect(isSafeAdminRedirect('/admin/articles/new')).toBe(true);
    expect(isSafeAdminRedirect('/admin/login')).toBe(false);
    expect(isSafeAdminRedirect('https://evil.example/admin/articles')).toBe(false);
    expect(isSafeAdminRedirect('/articles')).toBe(false);
  });

  it('validates slug format used by the editor', () => {
    expect(isValidSlug('build-blog-with-ai')).toBe(true);
    expect(isValidSlug('Build Blog')).toBe(false);
    expect(isValidSlug('-bad-')).toBe(false);
  });
});
