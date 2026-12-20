import { describe, expect, it } from 'vitest';
import {
  formatAdminDateTime,
  formatPublicDate,
  isUpdatedAfterPublish,
  readingTimeLabel,
} from '../src/lib/datetime';

describe('Asia/Shanghai datetime formatting', () => {
  it('formats public dates as YYYY-MM-DD in UTC+8 regardless of the instant offset', () => {
    expect(formatPublicDate('2026-12-20T14:30:00+08:00')).toBe('2026-12-20');
    expect(formatPublicDate('2026-12-19T16:30:00Z')).toBe('2026-12-20');
  });

  it('formats admin timestamps as YYYY-MM-DD HH:mm:ss in Asia/Shanghai', () => {
    expect(formatAdminDateTime('2026-12-20T14:30:05+08:00')).toBe('2026-12-20 14:30:05');
  });

  it('compares updatedAt and publishedAt by instant, not date string', () => {
    expect(isUpdatedAfterPublish('2026-12-20T15:00:00+08:00', '2026-12-20T14:30:00+08:00')).toBe(true);
    expect(isUpdatedAfterPublish('2026-12-20T14:30:00+08:00', '2026-12-20T14:30:00+08:00')).toBe(false);
  });

  it('never shows a reading time below 1 minute', () => {
    expect(readingTimeLabel(0)).toBe('预计阅读 1 分钟');
    expect(readingTimeLabel(6)).toBe('预计阅读 6 分钟');
  });
});
