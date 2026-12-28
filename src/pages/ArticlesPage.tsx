import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { listArticles, listCategories, listProjects, listTags } from '../api/publicApi';
import type { ArticleListItem, CategoryPublic, ProjectPublic, TagPublic } from '../api/types';
import { Pagination } from '../components/Pagination';
import { useProfile } from '../context/ProfileContext';
import { useSeo } from '../hooks/useSeo';
import { resolveBrandNameFromProfile } from '../lib/brand';
import { formatPublicDate, readingTimeLabel } from '../lib/datetime';
import {
  activeFilterCount,
  localArticleMatch,
  parseArticleFilters,
  serializeArticleFilters,
} from '../lib/filters';

export function ArticlesPage() {
  const { profile } = useProfile();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseArticleFilters(params), [params]);
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<CategoryPublic[]>([]);
  const [tags, setTags] = useState<TagPublic[]>([]);
  const [projects, setProjects] = useState<ProjectPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);

  const brandName = resolveBrandNameFromProfile(profile);

  useSeo({
    title: `文章 | ${brandName}`,
    description: profile?.seoDescription ?? '阅读卢卡斯少的产品实战文章。',
    canonicalPath: '/articles',
    siteName: brandName,
  });

  function updateFilters(next: Partial<typeof filters>, resetPage = false) {
    const merged = { ...filters, ...next, page: resetPage ? 1 : (next.page ?? filters.page) };
    const search = serializeArticleFilters(merged);
    setParams(new URLSearchParams(search.startsWith('?') ? search.slice(1) : search));
  }

  useEffect(() => {
    const controller = new AbortController();
    void Promise.all([
      listCategories(controller.signal),
      listTags(controller.signal),
      listProjects({}, controller.signal),
    ])
      .then(([categoryData, tagData, projectData]) => {
        setCategories(categoryData);
        setTags(tagData);
        setProjects(projectData);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void listArticles(
      {
        page: filters.page,
        pageSize: 10,
        category: filters.category || undefined,
        tag: filters.tag || undefined,
        project: filters.project || undefined,
      },
      controller.signal,
    )
      .then((result) => {
        if (result.totalPages > 0 && filters.page > result.totalPages) {
          updateFilters({ page: 1 });
          return;
        }
        setArticles(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string }).name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : '加载失败');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.tag, filters.project, filters.page]);

  const visibleArticles = articles.filter((article) =>
    localArticleMatch(article.title, article.summary, localQuery),
  );
  const selectedCount = activeFilterCount(filters);

  return (
    <div className="reading-width stack-16">
      <h1 className="page-title" ref={headingRef} tabIndex={-1}>
        文章
      </h1>

      <div className="hide-on-desktop">
        <button
          type="button"
          className="btn btn-secondary"
          aria-expanded={panelOpen}
          onClick={() => setPanelOpen((value) => !value)}
        >
          筛选{selectedCount > 0 ? `（${selectedCount}）` : ''}
        </button>
      </div>

      <div className={panelOpen ? 'stack-12' : 'stack-12 hide-on-mobile'}>
        <div className="row" role="group" aria-label="分类筛选">
          <button
            type="button"
            className="filter-chip"
            aria-pressed={!filters.category}
            onClick={() => updateFilters({ category: '' }, true)}
          >
            全部
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className="filter-chip"
              aria-pressed={filters.category === category.slug}
              onClick={() => updateFilters({ category: category.slug }, true)}
            >
              {category.name}
            </button>
          ))}
        </div>
        <div className="row" role="group" aria-label="标签筛选">
          <button
            type="button"
            className="filter-chip"
            aria-pressed={!filters.tag}
            onClick={() => updateFilters({ tag: '' }, true)}
          >
            全部标签
          </button>
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              className="filter-chip"
              aria-pressed={filters.tag === tag.slug}
              onClick={() => updateFilters({ tag: tag.slug }, true)}
            >
              {tag.name}
            </button>
          ))}
        </div>
        <label className="field">
          <span className="label">作品</span>
          <select
            value={filters.project}
            onChange={(event) => updateFilters({ project: event.target.value }, true)}
          >
            <option value="">全部作品</option>
            {projects.map((project) => (
              <option key={project.id} value={project.slug}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
        {selectedCount > 0 ? (
          <div className="row">
            {filters.category ? (
              <button type="button" className="chip" onClick={() => updateFilters({ category: '' }, true)}>
                分类：{filters.category} ×
              </button>
            ) : null}
            {filters.tag ? (
              <button type="button" className="chip" onClick={() => updateFilters({ tag: '' }, true)}>
                标签：{filters.tag} ×
              </button>
            ) : null}
            {filters.project ? (
              <button type="button" className="chip" onClick={() => updateFilters({ project: '' }, true)}>
                作品：{filters.project} ×
              </button>
            ) : null}
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => updateFilters({ category: '', tag: '', project: '' }, true)}
            >
              清空筛选
            </button>
          </div>
        ) : null}
      </div>

      <label className="field">
        <span className="label">在当前页结果中筛选</span>
        <input
          value={localQuery}
          onChange={(event) => setLocalQuery(event.target.value)}
          placeholder="仅过滤本页标题和摘要，不影响服务器总数"
        />
        <span className="hint">这是当前页本地过滤，服务器共 {total} 篇。</span>
      </label>

      {loading ? <div role="status">加载中</div> : null}
      {error ? (
        <div className="alert alert-danger" role="alert">
          加载失败
          <button type="button" className="btn btn-secondary" onClick={() => updateFilters({})}>
            重试
          </button>
        </div>
      ) : null}

      {!loading && !error && articles.length === 0 ? (
        <div className="empty-state">
          <h2>{selectedCount > 0 ? '暂无符合条件的文章' : '暂无文章'}</h2>
          {selectedCount > 0 ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => updateFilters({ category: '', tag: '', project: '' }, true)}
            >
              清空筛选
            </button>
          ) : (
            <Link className="btn btn-secondary" to="/showcase">
              查看作品
            </Link>
          )}
        </div>
      ) : null}

      <div className="plain-list">
        {visibleArticles.map((article) => (
          <article className="article-list-card plain-list-item" key={article.id}>
            <div className="stack-12">
              <h2>
                <Link to={`/articles/${article.slug}`}>{article.title}</Link>
              </h2>
              <p className="secondary clamp-2">{article.summary}</p>
              <p className="meta">
                <time dateTime={article.publishedAt}>{formatPublicDate(article.publishedAt)}</time>
                {' · '}
                {readingTimeLabel(article.readingTimeMinutes)}
              </p>
              {article.category || article.tags.length > 0 ? (
                <p className="meta">
                  {article.category ? (
                    <Link to={`/articles?category=${article.category.slug}`}>{article.category.name}</Link>
                  ) : null}
                  {article.tags.map((tag, index) => (
                    <span key={tag.id}>
                      {article.category || index > 0 ? ' · ' : null}
                      <Link to={`/articles?tag=${tag.slug}`}>{tag.name}</Link>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
            {article.coverUrl ? (
              <img
                className="cover-thumb"
                src={article.coverUrl}
                alt={`${article.title} 封面`}
                width={160}
                height={96}
                loading="lazy"
                decoding="async"
              />
            ) : null}
          </article>
        ))}
      </div>

      <Pagination
        page={filters.page}
        totalPages={totalPages}
        onChange={(page) => {
          updateFilters({ page });
          headingRef.current?.focus();
        }}
      />
    </div>
  );
}
