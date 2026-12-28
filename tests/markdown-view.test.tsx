import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownView } from '../src/components/MarkdownView';

describe('MarkdownView images', () => {
  it('lazy-loads article body images with async decoding', () => {
    const { container } = render(
      <MarkdownView markdown={'![封面示意](/uploads/inline.png "说明")'} />,
    );
    const image = container.querySelector('.markdown-figure img');
    expect(image).not.toBeNull();
    expect(image).toHaveAttribute('src', '/uploads/inline.png');
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image).toHaveAttribute('decoding', 'async');
  });

  it('keeps CLS-safe responsive sizing without forcing a 16:9 crop', () => {
    const css = readFileSync(resolve('src/styles/markdown.css'), 'utf8');
    expect(css).toContain('.markdown-figure img');
    expect(css).toContain('max-width: 100%');
    expect(css).toContain('height: auto');
    expect(css).toContain('width: auto');
    expect(css).not.toMatch(/\.markdown-figure img[\s\S]*aspect-ratio:\s*16\s*\/\s*9/);
  });
});
