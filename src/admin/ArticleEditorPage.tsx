import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  createArticle,
  getAdminArticle,
  listAdminCategories,
  listAdminProjects,
  listAdminTags,
  offlineArticle,
  publishArticle,
  updateArticle,
  uploadImage,
} from '../api/adminApi';
import { ApiError, type ArticleAdminDetail, type ArticleWriteRequest, type CategoryAdmin, type ProjectAdmin, type TagAdmin } from '../api/types';
import { fieldErrorMap } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CopyButton } from '../components/CopyButton';
import { MarkdownView } from '../components/MarkdownView';
import { ArticleStatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { formatAdminDateTime } from '../lib/datetime';
import { isValidSlug } from '../lib/slug';
import { absoluteUrl } from '../lib/seo';
import { clearUnsavedDraft, loadUnsavedDraft, saveUnsavedDraft } from '../lib/authRedirect';

interface EditorForm {
  title: string;
  slug: string;
  summary: string;
  contentMarkdown: string;
  coverUrl: string;
  categoryId: string;
  tagIds: string[];
  projectIds: string[];
  isFeatured: boolean;
}

const EMPTY: EditorForm = {
  title: '',
  slug: '',
  summary: '',
  contentMarkdown: '',
  coverUrl: '',
  categoryId: '',
  tagIds: [],
  projectIds: [],
  isFeatured: false,
};

function toForm(article: ArticleAdminDetail): EditorForm {
  return {
    title: article.title ?? '',
    slug: article.slug ?? '',
    summary: article.summary ?? '',
    contentMarkdown: article.contentMarkdown ?? '',
    coverUrl: article.coverUrl ?? '',
    categoryId: article.categoryId ?? '',
    tagIds: article.tagIds ?? [],
    projectIds: article.projectIds ?? [],
    isFeatured: article.isFeatured,
  };
}

function toWrite(form: EditorForm): ArticleWriteRequest {
  return {
    title: form.title,
    slug: form.slug || null,
    summary: form.summary || null,
    contentMarkdown: form.contentMarkdown || null,
    coverUrl: form.coverUrl || null,
    categoryId: form.categoryId || null,
    tagIds: form.tagIds,
    projectIds: form.projectIds,
    isFeatured: form.isFeatured,
  };
}

export function ArticleEditorPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [articleId, setArticleId] = useState<string | null>(id ?? null);
  const [detail, setDetail] = useState<ArticleAdminDetail | null>(null);
  const [form, setForm] = useState<EditorForm>(EMPTY);
  const [saved, setSaved] = useState<EditorForm>(EMPTY);
  const [categories, setCategories] = useState<CategoryAdmin[]>([]);
  const [tags, setTags] = useState<TagAdmin[]>([]);
  const [projects, setProjects] = useState<ProjectAdmin[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveState, setSaveState] = useState('未保存');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'split' | 'write' | 'preview'>(params.get('preview') ? 'preview' : 'split');
  const [confirmUpdate, setConfirmUpdate] = useState(false);
  const [confirmOffline, setConfirmOffline] = useState(false);
  const [publishedInfo, setPublishedInfo] = useState<string | null>(null);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved]);
  const slugLocked = Boolean(detail?.publishedAt);
  const draftKey = `article:${articleId ?? 'new'}`;

  const blocker = useBlocker(dirty);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    if (dirty) {
      saveUnsavedDraft(draftKey, form);
      setSaveState('未保存');
    }
  }, [dirty, draftKey, form]);

  useEffect(() => {
    void Promise.all([listAdminCategories(), listAdminTags(), listAdminProjects()]).then(
      ([categoryData, tagData, projectData]) => {
        setCategories(categoryData);
        setTags(tagData);
        setProjects(projectData);
      },
    );
  }, []);

  useEffect(() => {
    if (!id) {
      const restored = loadUnsavedDraft<EditorForm>(draftKey);
      if (restored) {
        setForm(restored);
      }
      return;
    }
    void getAdminArticle(id).then((article) => {
      setDetail(article);
      setArticleId(article.id);
      const next = toForm(article);
      const restored = loadUnsavedDraft<EditorForm>(`article:${article.id}`);
      setForm(restored ?? next);
      setSaved(next);
      setSaveState(restored ? '未保存' : `已保存 · ${formatAdminDateTime(article.updatedAt)}`);
    });
  }, [id, draftKey]);

  function patch(partial: Partial<EditorForm>) {
    setForm((prev) => ({ ...prev, ...partial }));
  }

  function validateDraft(): boolean {
    const next: Record<string, string> = {};
    if (!form.title.trim()) {
      next.title = '请填写标题';
    }
    if (form.slug && !isValidSlug(form.slug)) {
      next.slug = 'slug 格式不正确';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validatePublish(): boolean {
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = '请填写标题';
    if (!form.slug.trim() || !isValidSlug(form.slug)) next.slug = '请填写合法 slug';
    if (!form.summary.trim()) next.summary = '请填写摘要';
    if (!form.contentMarkdown.trim()) next.contentMarkdown = '请填写正文';
    if (!form.categoryId) next.categoryId = '请选择分类';
    if (form.tagIds.length > 10) next.tagIds = '最多 10 个标签';
    if (form.projectIds.length > 5) next.projectIds = '最多关联 5 个作品';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function saveDraft(): Promise<string | null> {
    if (!validateDraft()) {
      return null;
    }
    setBusy(true);
    setSaveState('保存中');
    try {
      const payload = toWrite(form);
      const result = articleId ? await updateArticle(articleId, payload) : await createArticle(payload);
      const next = toForm(result);
      setDetail(result);
      setArticleId(result.id);
      setForm(next);
      setSaved(next);
      clearUnsavedDraft(draftKey);
      clearUnsavedDraft(`article:${result.id}`);
      setSaveState(`已保存 · ${formatAdminDateTime(result.updatedAt)}`);
      if (!articleId) {
        navigate(`/admin/articles/${result.id}/edit`, { replace: true });
      }
      return result.id;
    } catch (err) {
      setSaveState('保存失败');
      if (err instanceof ApiError) {
        setErrors(fieldErrorMap(err));
        if (err.code === 'SLUG_CONFLICT') {
          setErrors((prev) => ({ ...prev, slug: 'slug 已存在' }));
        }
      }
      toast.push(err instanceof Error ? err.message : '保存失败', 'error');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (!validatePublish()) {
      toast.push('请先完成发布必填项', 'error');
      return;
    }
    setBusy(true);
    const savedId = await saveDraft();
    if (!savedId) {
      setBusy(false);
      return;
    }
    try {
      const result = await publishArticle(savedId);
      setDetail(result);
      setSaved(toForm(result));
      setForm(toForm(result));
      setPublishedInfo(result.slug ?? form.slug);
      toast.push('已发布', 'success');
    } catch (err) {
      toast.push('已保存，发布失败', 'error');
      if (err instanceof ApiError) {
        setErrors(fieldErrorMap(err));
      }
    } finally {
      setBusy(false);
    }
  }

  async function savePublished() {
    if (!validatePublish() || !articleId) {
      return;
    }
    setBusy(true);
    try {
      const result = await updateArticle(articleId, toWrite(form));
      setDetail(result);
      setForm(toForm(result));
      setSaved(toForm(result));
      setSaveState(`已保存 · ${formatAdminDateTime(result.updatedAt)}`);
      toast.push('已更新线上内容', 'success');
    } catch (err) {
      toast.push(err instanceof Error ? err.message : '保存失败', 'error');
    } finally {
      setBusy(false);
      setConfirmUpdate(false);
    }
  }

  async function onUpload(file: File, asCover: boolean) {
    try {
      const uploaded = await uploadImage(file);
      if (asCover) {
        patch({ coverUrl: uploaded.url });
      } else {
        const snippet = `![图片](${uploaded.url})`;
        const el = textareaRef.current;
        if (el) {
          const start = el.selectionStart;
          const next = `${form.contentMarkdown.slice(0, start)}${snippet}${form.contentMarkdown.slice(el.selectionEnd)}`;
          patch({ contentMarkdown: next });
        } else {
          patch({ contentMarkdown: `${form.contentMarkdown}\n${snippet}` });
        }
      }
      toast.push('上传成功', 'success');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'FILE_TOO_LARGE') {
        toast.push('文件超过 5 MB', 'error');
      } else if (err instanceof ApiError && err.code === 'UNSUPPORTED_FILE_TYPE') {
        toast.push('仅支持 JPG、PNG、WebP', 'error');
      } else {
        toast.push(err instanceof Error ? err.message : '上传失败', 'error');
      }
    }
  }

  return (
    <div className="stack-16">
      <div className="section-head">
        <div>
          <Link to="/admin/articles">← 返回文章管理</Link>
          <h1 className="page-title">{isNew && !articleId ? '新建文章' : '编辑文章'}</h1>
        </div>
        <div className="row">
          {detail ? <ArticleStatusBadge status={detail.status} /> : null}
          {detail?.status === 'PUBLISHED' ? (
            <>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => setConfirmUpdate(true)}>
                保存更新
              </button>
              <button type="button" className="btn btn-danger" onClick={() => setConfirmOffline(true)}>
                下线
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void saveDraft()}>
                {detail?.status === 'OFFLINE' ? '保存修改' : '保存草稿'}
              </button>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void publish()}>
                {detail?.status === 'OFFLINE' ? '重新发布' : '发布'}
              </button>
            </>
          )}
        </div>
      </div>

      <label className="field">
        <span>标题</span>
        <input value={form.title} maxLength={150} onChange={(event) => patch({ title: event.target.value })} />
        {errors.title ? <span className="field-error">{errors.title}</span> : null}
      </label>

      <div className="row">
        <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
          上传图片
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setMode('write')}>
          写作
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setMode('preview')}>
          预览
        </button>
        <button type="button" className="btn btn-ghost hide-on-mobile" onClick={() => setMode('split')}>
          双栏
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void onUpload(file, false);
            }
            event.target.value = '';
          }}
        />
      </div>

      <div className={`editor-grid${mode === 'split' ? ' split' : ''}`}>
        {mode !== 'preview' ? (
          <div className="editor-pane">
            <textarea
              ref={textareaRef}
              value={form.contentMarkdown}
              onChange={(event) => patch({ contentMarkdown: event.target.value })}
              aria-label="Markdown 正文"
            />
            {errors.contentMarkdown ? <span className="field-error">{errors.contentMarkdown}</span> : null}
          </div>
        ) : null}
        {mode !== 'write' ? (
          <div className="preview-pane">
            <MarkdownView markdown={form.contentMarkdown} />
          </div>
        ) : null}
      </div>

      <section className="card stack-16">
        <h2>内容属性</h2>
        <label className="field">
          <span>摘要</span>
          <textarea maxLength={300} value={form.summary} onChange={(event) => patch({ summary: event.target.value })} />
          {errors.summary ? <span className="field-error">{errors.summary}</span> : null}
        </label>
        <label className="field">
          <span>slug</span>
          <input
            value={form.slug}
            disabled={slugLocked}
            onChange={(event) => patch({ slug: event.target.value })}
          />
          {slugLocked ? <span className="hint">首次发布后 slug 已锁定，以保持原链接有效。</span> : null}
          {errors.slug ? <span className="field-error">{errors.slug}</span> : null}
        </label>
        <label className="field">
          <span>封面 URL</span>
          <input value={form.coverUrl} onChange={(event) => patch({ coverUrl: event.target.value })} />
        </label>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/jpeg,image/png,image/webp';
            input.onchange = () => {
              const file = input.files?.[0];
              if (file) void onUpload(file, true);
            };
            input.click();
          }}
        >
          上传并设为封面
        </button>
        <label className="field">
          <span>分类</span>
          <select value={form.categoryId} onChange={(event) => patch({ categoryId: event.target.value })}>
            <option value="">请选择分类</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId ? <span className="field-error">{errors.categoryId}</span> : null}
        </label>
        <fieldset className="stack-12">
          <legend>标签（最多 10 个）</legend>
          {tags.map((tag) => {
            const checked = form.tagIds.includes(tag.id);
            return (
              <label key={tag.id} className="row">
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!checked && form.tagIds.length >= 10}
                  onChange={() =>
                    patch({
                      tagIds: checked ? form.tagIds.filter((item) => item !== tag.id) : [...form.tagIds, tag.id],
                    })
                  }
                />
                {tag.name}
              </label>
            );
          })}
        </fieldset>
        <fieldset className="stack-12">
          <legend>关联作品（最多 5 个）</legend>
          {projects.map((project) => {
            const checked = form.projectIds.includes(project.id);
            return (
              <label key={project.id} className="row">
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!checked && form.projectIds.length >= 5}
                  onChange={() =>
                    patch({
                      projectIds: checked
                        ? form.projectIds.filter((item) => item !== project.id)
                        : [...form.projectIds, project.id],
                    })
                  }
                />
                {project.name}
              </label>
            );
          })}
        </fieldset>
        <label className="row">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(event) => patch({ isFeatured: event.target.checked })}
          />
          首页精选
        </label>
      </section>

      <p className="meta">{saveState}</p>
      {publishedInfo ? (
        <div className="alert alert-success">
          已发布
          <div className="row">
            <Link to={`/articles/${publishedInfo}`}>查看文章</Link>
            <CopyButton value={absoluteUrl(`/articles/${publishedInfo}`)} label="复制链接" />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="尚有未保存的修改"
        cancelLabel="继续编辑"
        confirmLabel="放弃修改"
        danger
        onCancel={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
      >
        离开后未保存内容可能丢失。
      </ConfirmDialog>
      <ConfirmDialog
        open={confirmUpdate}
        title="保存更新"
        confirmLabel="保存更新"
        onCancel={() => setConfirmUpdate(false)}
        onConfirm={() => void savePublished()}
      >
        《{form.title}》的修改将直接覆盖线上内容
      </ConfirmDialog>
      <ConfirmDialog
        open={confirmOffline}
        title="确认下线"
        confirmLabel="确认下线"
        danger
        onCancel={() => setConfirmOffline(false)}
        onConfirm={() => {
          if (!articleId) return;
          void offlineArticle(articleId).then((result) => {
            setDetail(result);
            setConfirmOffline(false);
            toast.push('文章已下线', 'success');
          });
        }}
      >
        《{form.title}》下线后原链接将返回 404。
      </ConfirmDialog>
    </div>
  );
}
