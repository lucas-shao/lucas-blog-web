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
});
