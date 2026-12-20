import { describe, expect, it } from 'vitest';
import { extractToc, isDangerousUrl, sanitizeMarkdownSource, sanitizeUrl } from '../src/lib/markdown';

describe('markdown sanitization and TOC', () => {
  it('strips script, iframe, event handlers and dangerous protocols', () => {
    const dirty = [
      '# Title',
      '<script>alert(1)</script>',
      '<iframe src="https://evil.example"></iframe>',
      '<img src="x" onerror="alert(1)" />',
      '[x](javascript:alert(1))',
      '[y](vbscript:msgbox)',
      '[z](data:text/html;base64,aaaa)',
    ].join('\n');
    const clean = sanitizeMarkdownSource(dirty);
    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/<iframe/i);
    expect(clean).not.toMatch(/onerror/i);
    expect(clean).not.toMatch(/javascript:/i);
    expect(sanitizeUrl('javascript:alert(1)')).toBe('');
    expect(isDangerousUrl('data:text/html,hi')).toBe(true);
  });

  it('builds stable deduplicated H2/H3 anchors and ignores fenced code', () => {
    const markdown = ['## 先确定阅读路径', '```', '## 不是标题', '```', '## 先确定阅读路径', '### 细节'].join('\n');
    expect(extractToc(markdown)).toEqual([
      { id: '先确定阅读路径', text: '先确定阅读路径', level: 2 },
      { id: '先确定阅读路径-2', text: '先确定阅读路径', level: 2 },
      { id: '细节', text: '细节', level: 3 },
    ]);
  });
});
