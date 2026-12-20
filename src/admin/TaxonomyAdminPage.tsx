import { useEffect, useState } from 'react';
import {
  createCategory,
  createTag,
  deleteCategory,
  deleteTag,
  listAdminCategories,
  listAdminTags,
  updateCategory,
  updateTag,
} from '../api/adminApi';
import { ApiError, type CategoryAdmin, type TagAdmin } from '../api/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';
import { isValidSlug } from '../lib/slug';

export function TaxonomyAdminPage() {
  const toast = useToast();
  const [categories, setCategories] = useState<CategoryAdmin[]>([]);
  const [tags, setTags] = useState<TagAdmin[]>([]);
  const [catError, setCatError] = useState<string | null>(null);
  const [tagError, setTagError] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({ id: '', name: '', slug: '', sortOrder: 0 });
  const [tagForm, setTagForm] = useState({ id: '', name: '', slug: '' });
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ type: 'category' | 'tag'; id: string; name: string } | null>(
    null,
  );

  async function loadCategories() {
    setCatError(null);
    try {
      setCategories(await listAdminCategories());
    } catch (err) {
      setCatError(err instanceof Error ? err.message : '加载失败');
    }
  }

  async function loadTags() {
    setTagError(null);
    try {
      setTags(await listAdminTags());
    } catch (err) {
      setTagError(err instanceof Error ? err.message : '加载失败');
    }
  }

  useEffect(() => {
    void loadCategories();
    void loadTags();
  }, []);

  async function saveCategory() {
    setInlineError(null);
    if (!catForm.name.trim() || !isValidSlug(catForm.slug)) {
      setInlineError('请填写合法的分类名称和 slug');
      return;
    }
    try {
      if (catForm.id) {
        await updateCategory(catForm.id, {
          name: catForm.name,
          slug: catForm.slug,
          sortOrder: catForm.sortOrder,
        });
      } else {
        await createCategory({ name: catForm.name, slug: catForm.slug, sortOrder: catForm.sortOrder });
      }
      setCatForm({ id: '', name: '', slug: '', sortOrder: 0 });
      await loadCategories();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'SLUG_CONFLICT') {
        setInlineError('slug 已存在');
      } else if (err instanceof ApiError && err.code === 'INVALID_STATE') {
        setInlineError('该分类 slug 已在公开文章中使用，已锁定');
      } else {
        setInlineError(err instanceof Error ? err.message : '保存失败');
      }
    }
  }

  async function saveTag() {
    setInlineError(null);
    if (!tagForm.name.trim() || !isValidSlug(tagForm.slug)) {
      setInlineError('请填写合法的标签名称和 slug');
      return;
    }
    try {
      if (tagForm.id) {
        await updateTag(tagForm.id, { name: tagForm.name, slug: tagForm.slug });
      } else {
        await createTag({ name: tagForm.name, slug: tagForm.slug });
      }
      setTagForm({ id: '', name: '', slug: '' });
      await loadTags();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'SLUG_CONFLICT') {
        setInlineError('slug 已存在');
      } else if (err instanceof ApiError && err.code === 'INVALID_STATE') {
        setInlineError('该标签 slug 已在公开文章中使用，已锁定');
      } else {
        setInlineError(err instanceof Error ? err.message : '保存失败');
      }
    }
  }

  return (
    <div className="stack-16">
      <h1 className="page-title">分类与标签</h1>
      {inlineError ? (
        <div className="alert alert-danger" role="alert">
          {inlineError}
        </div>
      ) : null}
      <div className="project-grid">
        <section className="card stack-12">
          <h2>分类</h2>
          {catError ? (
            <div className="alert alert-danger">
              加载失败
              <button type="button" className="btn btn-secondary" onClick={() => void loadCategories()}>
                重试
              </button>
            </div>
          ) : null}
          <label className="field">
            <span>名称</span>
            <input value={catForm.name} maxLength={30} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
          </label>
          <label className="field">
            <span>slug</span>
            <input value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} />
          </label>
          <label className="field">
            <span>排序</span>
            <input
              type="number"
              value={catForm.sortOrder}
              onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })}
            />
          </label>
          <button type="button" className="btn btn-primary" onClick={() => void saveCategory()}>
            {catForm.id ? '保存分类' : '新增分类'}
          </button>
          {categories.map((category) => (
            <article key={category.id} className="stack-12">
              <strong>{category.name}</strong>
              <p className="meta">
                {category.slug} · 引用 {category.articleCount} · 排序 {category.sortOrder}
              </p>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    setCatForm({
                      id: category.id,
                      name: category.name,
                      slug: category.slug,
                      sortOrder: category.sortOrder,
                    })
                  }
                >
                  编辑
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={category.articleCount > 0}
                  onClick={() => setPendingDelete({ type: 'category', id: category.id, name: category.name })}
                >
                  删除
                </button>
              </div>
              {category.articleCount > 0 ? (
                <p className="hint">已被 {category.articleCount} 篇文章引用，无法删除</p>
              ) : null}
            </article>
          ))}
        </section>
        <section className="card stack-12">
          <h2>标签</h2>
          {tagError ? (
            <div className="alert alert-danger">
              加载失败
              <button type="button" className="btn btn-secondary" onClick={() => void loadTags()}>
                重试
              </button>
            </div>
          ) : null}
          <label className="field">
            <span>名称</span>
            <input value={tagForm.name} maxLength={30} onChange={(e) => setTagForm({ ...tagForm, name: e.target.value })} />
          </label>
          <label className="field">
            <span>slug</span>
            <input value={tagForm.slug} onChange={(e) => setTagForm({ ...tagForm, slug: e.target.value })} />
          </label>
          <button type="button" className="btn btn-primary" onClick={() => void saveTag()}>
            {tagForm.id ? '保存标签' : '新增标签'}
          </button>
          {tags.map((tag) => (
            <article key={tag.id} className="stack-12">
              <strong>{tag.name}</strong>
              <p className="meta">
                {tag.slug} · 引用 {tag.articleCount}
              </p>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setTagForm({ id: tag.id, name: tag.name, slug: tag.slug })}
                >
                  编辑
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={tag.articleCount > 0}
                  onClick={() => setPendingDelete({ type: 'tag', id: tag.id, name: tag.name })}
                >
                  删除
                </button>
              </div>
              {tag.articleCount > 0 ? <p className="hint">已被 {tag.articleCount} 篇文章引用，无法删除</p> : null}
            </article>
          ))}
        </section>
      </div>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="确认删除"
        confirmLabel="删除"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          const action =
            pendingDelete.type === 'category' ? deleteCategory(pendingDelete.id) : deleteTag(pendingDelete.id);
          void action
            .then(async () => {
              toast.push('已删除', 'success');
              setPendingDelete(null);
              await loadCategories();
              await loadTags();
            })
            .catch(async (err: unknown) => {
              if (err instanceof ApiError && err.code === 'RESOURCE_IN_USE') {
                toast.push('仍被文章引用，无法删除', 'error');
                await loadCategories();
                await loadTags();
              } else {
                toast.push(err instanceof Error ? err.message : '删除失败', 'error');
              }
              setPendingDelete(null);
            });
        }}
      >
        确定删除「{pendingDelete?.name}」吗？
      </ConfirmDialog>
    </div>
  );
}
