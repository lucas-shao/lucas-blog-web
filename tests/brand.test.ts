import { describe, expect, it } from 'vitest';
import { BRAND_NAME, resolveBrandName } from '../src/lib/brand';

describe('brand name resolution', () => {
  it('maps legacy lucas.shao + 卢卡斯少 profile fields to 卢卡斯少', () => {
    expect(resolveBrandName('lucas.shao', '卢卡斯少')).toBe(BRAND_NAME);
    expect(resolveBrandName('卢卡斯少', 'lucas.shao')).toBe(BRAND_NAME);
    expect(resolveBrandName('lucas.shao / 卢卡斯少', '卢卡斯少')).toBe(BRAND_NAME);
  });

  it('falls back to 卢卡斯少 when profile brand fields are missing', () => {
    expect(resolveBrandName(undefined, undefined)).toBe('卢卡斯少');
    expect(resolveBrandName('', '')).toBe('卢卡斯少');
  });

  it('never concatenates the legacy English and Chinese names', () => {
    const brand = resolveBrandName('lucas.shao', '卢卡斯少');
    expect(brand).toBe('卢卡斯少');
    expect(brand).not.toContain('lucas.shao');
    expect(brand).not.toContain('/');
  });
});
