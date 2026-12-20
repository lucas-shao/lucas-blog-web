import { useEffect, useMemo, useState } from 'react';
import { getAdminProfile, updateAdminProfile, uploadImage } from '../api/adminApi';
import type { ProfileWriteRequest, SiteProfile, SocialPlatform } from '../api/types';
import { MarkdownView } from '../components/MarkdownView';
import { useProfile } from '../context/ProfileContext';
import { useToast } from '../context/ToastContext';
import { resolveBrandName } from '../lib/brand';

function toForm(profile: SiteProfile): ProfileWriteRequest {
  return {
    siteName: profile.siteName,
    displayName: profile.displayName,
    tagline: profile.tagline,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl,
    aboutMarkdown: profile.aboutMarkdown,
    seoDescription: profile.seoDescription,
    socialLinks: profile.socialLinks.map((link) => ({
      id: link.id,
      platform: link.platform,
      label: link.label,
      value: link.value,
      url: link.url,
      isVisible: link.isVisible,
      sortOrder: link.sortOrder,
    })),
  };
}

export function SettingsAdminPage() {
  const toast = useToast();
  const { reload } = useProfile();
  const [form, setForm] = useState<ProfileWriteRequest | null>(null);
  const [saved, setSaved] = useState<ProfileWriteRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved]);

  async function load() {
    setError(null);
    try {
      const profile = await getAdminProfile();
      const next = toForm(profile);
      setForm(next);
      setSaved(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    }
  }

  useEffect(() => {
    void load();
  }, []);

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

  async function save() {
    if (!form) return;
    setBusy(true);
    try {
      const result = await updateAdminProfile(form);
      const next = toForm(result);
      setForm(next);
      setSaved(next);
      await reload();
      toast.push('保存成功', 'success');
    } catch (err) {
      toast.push(err instanceof Error ? err.message : '保存失败', 'error');
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        加载失败，已禁止用空值覆盖原资料。
        <button type="button" className="btn btn-secondary" onClick={() => void load()}>
          重试
        </button>
      </div>
    );
  }

  if (!form) {
    return <div role="status">加载中</div>;
  }

  return (
    <div className="stack-16">
      <div className="section-head">
        <h1 className="page-title">站点资料</h1>
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void save()}>
          保存
        </button>
      </div>
      <p className="hint">品牌预览：{resolveBrandName(form.siteName, form.displayName)}</p>
      <label className="field">
        <span>英文名 siteName</span>
        <input value={form.siteName} maxLength={80} onChange={(e) => setForm({ ...form, siteName: e.target.value })} />
      </label>
      <label className="field">
        <span>中文名 displayName</span>
        <input
          value={form.displayName}
          maxLength={80}
          onChange={(e) => setForm({ ...form, displayName: e.target.value })}
        />
      </label>
      <label className="field">
        <span>定位</span>
        <input value={form.tagline} maxLength={120} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
      </label>
      <label className="field">
        <span>简介</span>
        <textarea value={form.bio} maxLength={300} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
      </label>
      <label className="field">
        <span>头像 URL</span>
        <input
          value={form.avatarUrl ?? ''}
          onChange={(e) => setForm({ ...form, avatarUrl: e.target.value || null })}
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
              .then((result) => setForm((prev) => (prev ? { ...prev, avatarUrl: result.url } : prev)))
              .catch((err: unknown) => toast.push(err instanceof Error ? err.message : '上传失败', 'error'));
          };
          input.click();
        }}
      >
        上传头像
      </button>
      <div className="row">
        <button type="button" className="btn btn-ghost" onClick={() => setPreview(false)}>
          写作
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setPreview(true)}>
          预览
        </button>
      </div>
      {preview ? (
        <MarkdownView markdown={form.aboutMarkdown} />
      ) : (
        <label className="field">
          <span>关于正文</span>
          <textarea
            value={form.aboutMarkdown}
            onChange={(e) => setForm({ ...form, aboutMarkdown: e.target.value })}
          />
        </label>
      )}
      <label className="field">
        <span>搜索描述</span>
        <textarea
          maxLength={300}
          value={form.seoDescription}
          onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
        />
      </label>
      <section className="stack-12">
        <h2>社交入口</h2>
        {form.socialLinks.map((link, index) => (
          <article className="card stack-12" key={link.id ?? index}>
            <label className="field">
              <span>平台</span>
              <select
                value={link.platform}
                onChange={(e) => {
                  const socialLinks = [...form.socialLinks];
                  socialLinks[index] = { ...link, platform: e.target.value as SocialPlatform };
                  setForm({ ...form, socialLinks });
                }}
              >
                <option value="XIAOHONGSHU">小红书</option>
                <option value="GITHUB">GitHub</option>
                <option value="EMAIL">邮箱</option>
              </select>
            </label>
            <label className="field">
              <span>展示名</span>
              <input
                value={link.label}
                onChange={(e) => {
                  const socialLinks = [...form.socialLinks];
                  socialLinks[index] = { ...link, label: e.target.value };
                  setForm({ ...form, socialLinks });
                }}
              />
            </label>
            <label className="field">
              <span>账号或邮箱</span>
              <input
                value={link.value}
                onChange={(e) => {
                  const socialLinks = [...form.socialLinks];
                  socialLinks[index] = { ...link, value: e.target.value };
                  setForm({ ...form, socialLinks });
                }}
              />
            </label>
            <label className="field">
              <span>链接</span>
              <input
                value={link.url ?? ''}
                onChange={(e) => {
                  const socialLinks = [...form.socialLinks];
                  socialLinks[index] = { ...link, url: e.target.value || null };
                  setForm({ ...form, socialLinks });
                }}
              />
            </label>
            <label className="row">
              <input
                type="checkbox"
                checked={link.isVisible}
                onChange={(e) => {
                  const socialLinks = [...form.socialLinks];
                  socialLinks[index] = { ...link, isVisible: e.target.checked };
                  setForm({ ...form, socialLinks });
                }}
              />
              公开
            </label>
            <label className="field">
              <span>排序</span>
              <input
                type="number"
                value={link.sortOrder}
                onChange={(e) => {
                  const socialLinks = [...form.socialLinks];
                  socialLinks[index] = { ...link, sortOrder: Number(e.target.value) };
                  setForm({ ...form, socialLinks });
                }}
              />
            </label>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() =>
                setForm({ ...form, socialLinks: form.socialLinks.filter((_, itemIndex) => itemIndex !== index) })
              }
            >
              移除
            </button>
          </article>
        ))}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            setForm({
              ...form,
              socialLinks: [
                ...form.socialLinks,
                {
                  platform: 'GITHUB',
                  label: 'GitHub',
                  value: '',
                  url: null,
                  isVisible: false,
                  sortOrder: form.socialLinks.length * 10,
                },
              ],
            })
          }
        >
          添加社交入口
        </button>
      </section>
    </div>
  );
}
