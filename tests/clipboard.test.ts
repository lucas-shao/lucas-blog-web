import { describe, expect, it, vi } from 'vitest';
import { copyText } from '../src/lib/clipboard';

describe('clipboard fallback', () => {
  it('returns false when Clipboard API is denied and execCommand fails', async () => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockRejectedValue(new Error('denied')),
      },
    });
    document.execCommand = vi.fn().mockReturnValue(false);
    await expect(copyText('https://example.com/articles/demo')).resolves.toBe(false);
  });
});
