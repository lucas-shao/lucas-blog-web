import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getArticle } from '../api/publicApi';
import { ApiError, type ArticleDetail } from '../api/types';
import { Avatar } from '../components/Avatar';
import { CopyButton } from '../components/CopyButton';
import { MarkdownView } from '../components/MarkdownView';
import { ProjectCard } from '../components/ProjectCard';
import { SocialLinks } from '../components/SocialLinks';
import { PUBLIC_SHOW_SOCIAL_LINKS } from '../config/features';
import { useProfile } from '../context/ProfileContext';
import { useSeo } from '../hooks/useSeo';
import { formatPublicDate, isUpdatedAfterPublish, readingTimeLabel } from '../lib/datetime';
import { extractToc } from '../lib/markdown';
import { resolveBrandNameFromProfile } from '../lib/brand';
import { resolveBio } from '../lib/profileCopy';
import { absoluteUrl, blogPostingJsonLd, breadcrumbJsonLd, PERSON_ALTERNATE_NAME } from '../lib/seo';
import { NotFoundPage } from './NotFoundPage';

export function ArticleDetailPage() {
  const { slug = '' } = useParams();
  const { profile } = useProfile();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [titleExpanded, setTitleExpanded] = useState(false);
  const [activeId, setActiveId] = useState<string>('');

  const toc = useMemo(() => extractToc(article?.contentMarkdown ?? ''), [article?.contentMarkdown]);

  const brandName = resolveBrandNameFromProfile(profile);

  useSeo({
    title: notFound
      ? '页面不存在 | 卢卡斯少'
      : article
        ? `${article.title} | ${brandName}`
        : `文章 | ${brandName}`,
    description: notFound ? '页面不存在或已下线' : (article?.summary ?? profile?.seoDescription ?? ''),
    canonicalPath: notFound ? '/404' : `/articles/${slug}`,
    image: article?.coverUrl,
    type: notFound ? 'website' : 'article',
    noindex: notFound,
    siteName: brandName,
    article:
      !notFound && article
        ? {
            publishedTime: article.publishedAt,
            modifiedTime: article.updatedAt,
            author: PERSON_ALTERNATE_NAME,
            tags: article.tags.map((tag) => tag.name),
          }
        : null,
    jsonLd:
      !notFound && article
        ? [
            blogPostingJsonLd({
              title: article.title,
              description: article.summary,
              slug: article.slug,
              image: article.coverUrl,
              datePublished: article.publishedAt,
              dateModified: article.updatedAt,
              tags: article.tags.map((tag) => tag.name),
              authorName: brandName,
            }),
            breadcrumbJsonLd(article.title, article.slug),
          ]
        : null,
  });

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setError(null);
    void getArticle(slug, controller.signal)
      .then((data) => setArticle(data))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
          return;
        }
        setError(err instanceof Error ? err.message : '加载失败');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (toc.length === 0) {
      return;
    }
    const onScroll = () => {
      const offset = window.innerWidth >= 768 ? 80 : 16;
      let current = toc[0]?.id ?? '';
      for (const item of toc) {
        const node = document.getElementById(item.id);
        if (node && node.getBoundingClientRect().top - offset <= 0) {
          current = item.id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
        current = toc[toc.length - 1]?.id ?? current;
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [toc]);

  if (notFound) {
    return <NotFoundPage />;
  }

  if (loading) {
    return <div role="status">加载中</div>;
  }

  if (error || !article) {
    return (
      <div className="alert alert-danger" role="alert">
        加载失败
      </div>
    );
  }

  const canonical = absoluteUrl(`/articles/${article.slug}`);
  const showUpdated = isUpdatedAfterPublish(article.updatedAt, article.publishedAt);
  const opening = article.contentMarkdown.split(/\n{2,}/)[0] ?? '';
  const rest = article.contentMarkdown.slice(opening.length).replace(/^\n+/, '');

  return (
    <article className={`article-layout${toc.length > 0 ? ' has-toc' : ''}`}>
      <div className="reading-width stack-16">
        <nav className="breadcrumb" aria-label="面包屑">
          <Link to="/">首页</Link>
          <span aria-hidden="true">/</span>
          <Link to="/articles">文章</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{article.title}</span>
        </nav>
        <p className="hide-on-mobile">
          <Link to="/articles">返回文章列表</Link>
        </p>
        <h1 className={`page-title${titleExpanded ? '' : ' title-clamp'}`}>{article.title}</h1>
        <button
          type="button"
          className="btn btn-ghost hide-on-desktop"
          onClick={() => setTitleExpanded((value) => !value)}
        >
          {titleExpanded ? '收起标题' : '展开标题'}
        </button>
        <p className="meta">
          {resolveBrandNameFromProfile(profile)}
          {' · '}
          <time dateTime={article.publishedAt}>{formatPublicDate(article.publishedAt)}</time>
          {' · '}
          {readingTimeLabel(article.readingTimeMinutes)}
          {showUpdated ? (
            <>
              {' · 最后更新 '}
              <time dateTime={article.updatedAt}>{formatPublicDate(article.updatedAt)}</time>
            </>
          ) : null}
        </p>
        <div className="row">
          {article.category ? (
            <Link to={`/articles?category=${article.category.slug}`}>{article.category.name}</Link>
          ) : null}
          <button
            type="button"
            className="btn btn-ghost hide-on-desktop"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((value) => !value)}
          >
            更多信息
          </button>
        </div>
        {moreOpen ? (
          <div className="row">
            {article.tags.map((tag) => (
              <Link key={tag.id} className="static-tag" to={`/articles?tag=${tag.slug}`}>
                {tag.name}
              </Link>
            ))}
          </div>
        ) : (
          <div className="row hide-on-mobile">
            {article.tags.map((tag) => (
              <Link key={tag.id} className="static-tag" to={`/articles?tag=${tag.slug}`}>
                {tag.name}
              </Link>
            ))}
          </div>
        )}

        {toc.length > 0 ? (
          <div className="toc-mobile hide-on-desktop">
            <button
              type="button"
              className="btn btn-ghost"
              aria-expanded={tocOpen}
              onClick={() => setTocOpen((value) => !value)}
            >
              文章目录
            </button>
            {tocOpen ? (
              <ul className="toc-list">
                {toc.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'toc-h3' : undefined}>
                    <a
                      href={`#${item.id}`}
                      aria-current={activeId === item.id ? 'location' : undefined}
                      onClick={() => setTocOpen(false)}
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        <MarkdownView markdown={opening} />
        {article.coverUrl ? (
          <img
            className="hide-on-mobile article-cover"
            src={article.coverUrl}
            alt={article.title}
            width={1200}
            height={630}
            decoding="async"
            fetchPriority="high"
            style={{ maxHeight: 240, objectFit: 'contain', width: '100%', height: 'auto' }}
          />
        ) : null}
        {rest ? <MarkdownView markdown={rest} /> : null}

        <CopyButton value={canonical} label="复制链接" />

        {article.projects.length > 0 ? (
          <section className="stack-16">
            <h2 className="section-title">关联作品</h2>
            {article.projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </section>
        ) : null}

        {profile ? (
          <section className="author-note">
            <div className="row">
              <Avatar src={profile.avatarUrl} size="sm" />
              <div>
                <h2 className="author-note-name">{resolveBrandNameFromProfile(profile)}</h2>
                <p className="secondary">{resolveBio(profile.bio)}</p>
              </div>
            </div>
            {PUBLIC_SHOW_SOCIAL_LINKS ? <SocialLinks links={profile.socialLinks} /> : null}
          </section>
        ) : null}

        {article.previousArticle || article.nextArticle ? (
          <nav className="adjacent-nav" aria-label="相邻文章">
            {article.previousArticle ? (
              <Link to={`/articles/${article.previousArticle.slug}`}>
                <span className="meta">上一篇</span>
                <div>{article.previousArticle.title}</div>
              </Link>
            ) : null}
            {article.nextArticle ? (
              <Link to={`/articles/${article.nextArticle.slug}`}>
                <span className="meta">下一篇</span>
                <div>{article.nextArticle.title}</div>
              </Link>
            ) : null}
          </nav>
        ) : null}

        <p className="hide-on-desktop">
          <Link to="/articles">返回文章列表</Link>
        </p>
      </div>

      {toc.length > 0 ? (
        <aside className="toc-rail" aria-label="文章目录">
          <ul className="toc-list">
            {toc.map((item) => (
              <li key={item.id} className={item.level === 3 ? 'toc-h3' : undefined}>
                <a href={`#${item.id}`} aria-current={activeId === item.id ? 'location' : undefined}>
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </article>
  );
}
