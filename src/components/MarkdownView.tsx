import { useMemo, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeHighlight from 'rehype-highlight';
import { extractToc, sanitizeMarkdownSource, sanitizeUrl } from '../lib/markdown';
import { CopyButton } from './CopyButton';

interface MarkdownViewProps {
  markdown: string;
}

const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [...(defaultSchema.attributes?.code ?? []), ['className']],
    span: [...(defaultSchema.attributes?.span ?? []), ['className']],
    h2: [...(defaultSchema.attributes?.h2 ?? []), ['id']],
    h3: [...(defaultSchema.attributes?.h3 ?? []), ['id']],
    img: [...(defaultSchema.attributes?.img ?? []), ['width'], ['height']],
  },
};

function textFromChildren(children: ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(textFromChildren).join('');
  }
  if (children && typeof children === 'object' && 'props' in children) {
    return textFromChildren((children as { props?: { children?: ReactNode } }).props?.children);
  }
  return '';
}

export function MarkdownView({ markdown }: MarkdownViewProps) {
  const safe = useMemo(() => sanitizeMarkdownSource(markdown || ''), [markdown]);
  const toc = useMemo(() => extractToc(safe), [safe]);
  const headingQueues = new Map<string, string[]>();
  for (const item of toc) {
    const key = `${item.level}:${item.text}`;
    const list = headingQueues.get(key) ?? [];
    list.push(item.id);
    headingQueues.set(key, list);
  }
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  function nextId(level: 2 | 3, text: string): string | undefined {
    const key = `${level}:${text}`;
    const queue = headingQueues.get(key);
    return queue?.shift();
  }

  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight, [rehypeSanitize, schema]]}
        urlTransform={(url) => sanitizeUrl(url)}
        components={{
          h1: ({ children }) => {
            const text = textFromChildren(children);
            const id = nextId(2, text);
            return (
              <h2 id={id} tabIndex={-1}>
                {children}
              </h2>
            );
          },
          h2: ({ children }) => {
            const text = textFromChildren(children);
            const id = nextId(2, text);
            return (
              <h2 id={id} tabIndex={-1}>
                {children}
              </h2>
            );
          },
          h3: ({ children }) => {
            const text = textFromChildren(children);
            const id = nextId(3, text);
            return (
              <h3 id={id} tabIndex={-1}>
                {children}
              </h3>
            );
          },
          a: ({ href, children }) => {
            const safeHref = sanitizeUrl(href);
            const external = /^https?:\/\//i.test(safeHref);
            if (!safeHref) {
              return <span>{children}</span>;
            }
            return (
              <a
                href={safeHref}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {children}
                {external ? <span aria-hidden="true"> ↗</span> : null}
              </a>
            );
          },
          img: ({ src, alt, title, width, height }) => {
            const safeSrc = sanitizeUrl(typeof src === 'string' ? src : '');
            if (!safeSrc) {
              return null;
            }
            const parsedWidth = Number(width);
            const parsedHeight = Number(height);
            const hasDimensions =
              Number.isFinite(parsedWidth) &&
              parsedWidth > 0 &&
              Number.isFinite(parsedHeight) &&
              parsedHeight > 0;
            return (
              <figure className="markdown-figure">
                <img
                  src={safeSrc}
                  alt={alt ?? ''}
                  loading="lazy"
                  decoding="async"
                  {...(hasDimensions ? { width: parsedWidth, height: parsedHeight } : {})}
                  onClick={() => setLightbox({ src: safeSrc, alt: alt ?? '' })}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      setLightbox({ src: safeSrc, alt: alt ?? '' });
                    }
                  }}
                  tabIndex={0}
                />
                {title ? <figcaption>{title}</figcaption> : null}
              </figure>
            );
          },
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const text = String(children).replace(/\n$/, '');
            const match = /language-([\w-]+)/.exec(className ?? '');
            const isBlock = Boolean(match) || text.includes('\n');
            if (!isBlock) {
              return <code className={className}>{children}</code>;
            }
            const lang = match?.[1] ?? 'text';
            return (
              <div className="code-block">
                <div className="code-toolbar">
                  <span>{lang}</span>
                  <CopyButton value={text} label="复制" multiline />
                </div>
                <pre tabIndex={0} role="region" aria-label={`${lang} 代码，可横向滚动`}>
                  <code className={className}>{children}</code>
                </pre>
              </div>
            );
          },
          table: ({ children }) => (
            <div className="table-wrap" tabIndex={0} role="region" aria-label="表格，可横向滚动">
              <div className="table-hint">左右滑动查看</div>
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {safe}
      </ReactMarkdown>
      {lightbox ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="图片预览"
          onClick={() => setLightbox(null)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setLightbox(null);
            }
          }}
        >
          <button type="button" className="btn btn-secondary" onClick={() => setLightbox(null)}>
            关闭
          </button>
          <img src={lightbox.src} alt={lightbox.alt} onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </div>
  );
}
