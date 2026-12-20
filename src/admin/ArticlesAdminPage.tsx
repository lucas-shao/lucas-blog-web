import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  deleteArticle,
  listAdminArticles,
  offlineArticle,
  publishArticle,
} from '../api/adminApi';
import type { ArticleAdminListItem, ArticleStatus } from '../api/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Pagination } from '../components/Pagination';
import { ArticleStatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { formatAdminDateTime } from '../lib/datetime';

const TABS: Array<{ id: '' | ArticleStatus; label: string }> = [
  { id: '', label: '全部' },
  { id: 'DRAFT', label: '草稿' },
  { id: 'PUBLISHED', label: '已发布' },
  { id: 'OFFLINE', label: '已下线' },
];

export function ArticlesAdminPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'' | ArticleStatus>('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ArticleAdminListItem[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<{ type: 'delete' | 'offline'; article: ArticleAdminListItem } | null>(
    null,
  );

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const result = await listAdminArticles({
        status: status || undefined,
        page,
        pageSize: 20,
      });
      setItems(result.items);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, page]);

  async function confirmPending() {
    if (!pending) {
      return;
    }
    try {
      if (pending.type === 'delete') {
        await deleteArticle(pending.article.id);
        toast.push('草稿已删除', 'success');
      } else {
        await offlineArticle(pending.article.id);
        toast.push('文章已下线', 'success');
      }
      setPending(null);
      await load();
    } catch (err) {
      toast.push(err instanceof Error ? err.message : '操作失败', 'error');
    }
  }

  return (
    <div className="stack-16">
      <div className="section-head">
        <h1 className="page-title">文章管理</h1>
        <Link className="btn btn-primary" to="/admin/articles/new">
          新建
        </Link>
      </div>
      <div className="row" role="tablist" aria-label="状态筛选">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            role="tab"
            aria-selected={status === tab.id}
            className="filter-chip"
            onClick={() => {
              setStatus(tab.id);
              setPage(1);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {loading ? <div role="status">加载中</div> : null}
      {error ? (
        <div className="alert alert-danger" role="alert">
          加载失败
          <button type="button" className="btn btn-secondary" onClick={() => void load()}>
            重试
          </button>
        </div>
      ) : null}
      {!loading && items.length === 0 ? <div className="empty-state">暂无文章</div> : null}
      <div className="stack-12">
        {items.map((article) => (
          <article className="card stack-12" key={article.id}>
            <div className="row">
              <strong>{article.title}</strong>
              <ArticleStatusBadge status={article.status} />
            </div>
            <p className="meta">
              {article.category?.name ?? '未分类'}
              {' · '}
              {article.publishedAt ? formatAdminDateTime(article.publishedAt) : '未发布'}
              {' · 更新 '}
              {formatAdminDateTime(article.updatedAt)}
            </p>
            <div className="row">
              <Link className="btn btn-secondary" to={`/admin/articles/${article.id}/edit`}>
                编辑
              </Link>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate(`/admin/articles/${article.id}/edit?preview=1`)}
              >
                预览
              </button>
              {article.status === 'DRAFT' ? (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      void publishArticle(article.id)
                        .then(() => {
                          toast.push('已发布', 'success');
                          return load();
                        })
                        .catch((err: unknown) =>
                          toast.push(err instanceof Error ? err.message : '发布失败', 'error'),
                        );
                    }}
                  >
                    发布
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setPending({ type: 'delete', article })}
                  >
                    删除
                  </button>
                </>
              ) : null}
              {article.status === 'PUBLISHED' ? (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setPending({ type: 'offline', article })}
                >
                  下线
                </button>
              ) : null}
              {article.status === 'OFFLINE' ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    void publishArticle(article.id)
                      .then(() => {
                        toast.push('已重新发布', 'success');
                        return load();
                      })
                      .catch((err: unknown) =>
                        toast.push(err instanceof Error ? err.message : '发布失败', 'error'),
                      );
                  }}
                >
                  重新发布
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      <ConfirmDialog
        open={Boolean(pending)}
        title={pending?.type === 'delete' ? '删除草稿' : '确认下线'}
        confirmLabel={pending?.type === 'delete' ? '删除草稿' : '确认下线'}
        danger
        onCancel={() => setPending(null)}
        onConfirm={() => void confirmPending()}
      >
        {pending ? (
          <p>
            《{pending.article.title}》
            {pending.type === 'delete' ? '草稿删除后无法恢复。' : '下线后原链接将返回 404。'}
          </p>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}
