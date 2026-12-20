import { useEffect, useState } from 'react';
import {
  createProject,
  getAdminProject,
  listAdminProjects,
  updateProject,
  uploadImage,
} from '../api/adminApi';
import { ApiError, type ProjectAdmin, type ProjectStatus, type ProjectWriteRequest } from '../api/types';
import { fieldErrorMap } from '../api/client';
import { ProjectStatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { isValidSlug } from '../lib/slug';

const EMPTY: ProjectWriteRequest = {
  name: '',
  slug: '',
  summary: '',
  coverUrl: '',
  productUrl: '',
  githubUrl: '',
  techStack: [],
  status: 'IDEA',
  isVisible: false,
  isFeatured: false,
  sortOrder: 0,
  launchedAt: null,
};

export function ProjectsAdminPage() {
  const toast = useToast();
  const [items, setItems] = useState<ProjectAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectWriteRequest>(EMPTY);
  const [techInput, setTechInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await listAdminProjects());
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function openEdit(id?: string) {
    setErrors({});
    if (!id) {
      setEditingId(null);
      setForm(EMPTY);
      setTechInput('');
      setOpen(true);
      return;
    }
    const detail = await getAdminProject(id);
    setEditingId(id);
    setForm({
      name: detail.name,
      slug: detail.slug,
      summary: detail.summary,
      coverUrl: detail.coverUrl,
      productUrl: detail.productUrl,
      githubUrl: detail.githubUrl,
      techStack: detail.techStack,
      status: detail.status,
      isVisible: detail.isVisible,
      isFeatured: detail.isFeatured,
      sortOrder: detail.sortOrder,
      launchedAt: detail.launchedAt,
    });
    setTechInput(detail.techStack.join(', '));
    setOpen(true);
  }

  async function save() {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = '请填写名称';
    if (!isValidSlug(form.slug)) nextErrors.slug = 'slug 格式不正确';
    if (!form.summary.trim()) nextErrors.summary = '请填写简介';
    const techStack = techInput
      .split(/[,，]/)
      .map((item) => item.trim())
      .filter(Boolean);
    if (techStack.length > 8) nextErrors.techStack = '技术栈最多 8 项';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setBusy(true);
    try {
      const payload = { ...form, techStack };
      if (editingId) {
        await updateProject(editingId, payload);
      } else {
        await createProject(payload);
      }
      toast.push('保存成功', 'success');
      setOpen(false);
      await load();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(fieldErrorMap(err));
        if (err.code === 'SLUG_CONFLICT') {
          setErrors((prev) => ({ ...prev, slug: 'slug 已存在' }));
        }
      }
      toast.push(err instanceof Error ? err.message : '保存失败', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack-16">
      <div className="section-head">
        <h1 className="page-title">作品管理</h1>
        <button type="button" className="btn btn-primary" onClick={() => void openEdit()}>
          新增
        </button>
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
      {!loading && items.length === 0 ? <div className="empty-state">暂无作品，请新增。</div> : null}
      <div className="stack-12">
        {items.map((project) => (
          <article className="card stack-12" key={project.id}>
            <div className="row">
              <strong>{project.name}</strong>
              <ProjectStatusBadge status={project.status} />
            </div>
            <p className="meta">
              排序 {project.sortOrder} · {project.isVisible ? '公开展示' : '已隐藏'} ·{' '}
              {project.isFeatured ? '首页精选' : '非精选'}
            </p>
            <button type="button" className="btn btn-secondary" onClick={() => void openEdit(project.id)}>
              编辑
            </button>
          </article>
        ))}
      </div>
      {open ? (
        <>
          <div className="dialog-scrim" onClick={() => setOpen(false)} />
          <aside className="drawer-panel" role="dialog" aria-modal="true" aria-label="编辑作品">
            <h2>{editingId ? '编辑作品' : '新增作品'}</h2>
            <div className="stack-16">
              <label className="field">
                <span>名称</span>
                <input value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                {errors.name ? <span className="field-error">{errors.name}</span> : null}
              </label>
              <label className="field">
                <span>slug</span>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                {errors.slug ? <span className="field-error">{errors.slug}</span> : null}
              </label>
              <label className="field">
                <span>简介</span>
                <textarea
                  maxLength={200}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </label>
              <label className="field">
                <span>阶段</span>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                >
                  <option value="IDEA">构思中</option>
                  <option value="BUILDING">开发中</option>
                  <option value="LAUNCHED">已上线</option>
                  <option value="ARCHIVED">已归档</option>
                </select>
              </label>
              <label className="field">
                <span>排序</span>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                />
              </label>
              <label className="row">
                <input
                  type="checkbox"
                  checked={form.isVisible}
                  onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
                />
                公开展示
              </label>
              <label className="row">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                首页精选
              </label>
              <label className="field">
                <span>产品地址</span>
                <input
                  value={form.productUrl ?? ''}
                  onChange={(e) => setForm({ ...form, productUrl: e.target.value })}
                />
              </label>
              <label className="field">
                <span>源码地址</span>
                <input
                  value={form.githubUrl ?? ''}
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                />
              </label>
              <label className="field">
                <span>技术栈（逗号分隔，最多 8 项）</span>
                <input value={techInput} onChange={(e) => setTechInput(e.target.value)} />
              </label>
              <label className="field">
                <span>封面 URL</span>
                <input
                  value={form.coverUrl ?? ''}
                  onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                />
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
                    if (!file) return;
                    void uploadImage(file)
                      .then((result) => setForm((prev) => ({ ...prev, coverUrl: result.url })))
                      .catch((err: unknown) =>
                        toast.push(err instanceof Error ? err.message : '上传失败', 'error'),
                      );
                  };
                  input.click();
                }}
              >
                上传封面
              </button>
              <div className="row">
                <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
                  取消
                </button>
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void save()}>
                  保存
                </button>
              </div>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
