import { describe, expect, it } from 'vitest';
import { backfillFeatured } from '../src/lib/featured';

describe('homepage featured backfill', () => {
  it('keeps featured items first and backfills without duplicates', () => {
    const featured = [{ id: 'a' }, { id: 'b' }];
    const latest = [{ id: 'b' }, { id: 'c' }, { id: 'd' }];
    expect(backfillFeatured(featured, latest, 3).map((item) => item.id)).toEqual(['a', 'b', 'c']);
  });

  it('returns an empty list when both sources are empty', () => {
    expect(backfillFeatured([], [], 3)).toEqual([]);
  });
});
