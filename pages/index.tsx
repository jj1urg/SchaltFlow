import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Check,
  Cloud,
  Copy,
  Cpu,
  HardDrive,
  LogOut,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { auth } from 'void/client';
import {
  type AppType,
  formatBytes,
  getAppEditorUrl,
  type ProjectMetaDto,
  type QuotaSummary,
} from '../src/lib/quota';
import type { Props } from './index.server';

type FilterKind = 'all' | 'logic' | 'analog';

function formatTimestamp(ms: number): string {
  try {
    return new Intl.DateTimeFormat('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString();
  }
}

export default function HomePage({
  user: initialUser,
  projects: initialProjects,
  quota: initialQuota,
}: Props) {
  const [user, setUser] = useState(initialUser);
  const [projects, setProjects] = useState<ProjectMetaDto[]>(initialProjects);
  const [quota, setQuota] = useState<QuotaSummary | null>(initialQuota);
  const [filter, setFilter] = useState<FilterKind>('all');
  const [search, setSearch] = useState('');
  const [authLoading, setAuthLoading] = useState<'github' | 'google' | 'signout' | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter !== 'all' && p.appType !== filter) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [projects, filter, search]);

  const handleSocialSignIn = async (provider: 'github' | 'google') => {
    setErrorMsg(null);
    setAuthLoading(provider);
    try {
      const res = await auth.signIn.social({
        provider,
        callbackURL: '/',
      });
      if (res?.error) {
        setErrorMsg(res.error.message || 'サインインの開始に失敗しました。');
        setAuthLoading(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'サインインに失敗しました。');
      setAuthLoading(null);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    setAuthLoading('signout');
    try {
      await auth.signOut();
      setUser(null);
      setProjects([]);
      setQuota(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'サインアウトに失敗しました。');
    } finally {
      setAuthLoading(null);
    }
  };

  const handleRefresh = async () => {
    setErrorMsg(null);
    setRefreshing(true);
    try {
      const res = await window.fetch('/api/projects', { credentials: 'same-origin' });
      if (!res.ok) {
        throw new Error(`読み込みに失敗しました (HTTP ${res.status})`);
      }
      const data = (await res.json()) as { projects: ProjectMetaDto[]; quota: QuotaSummary };
      setProjects(data.projects);
      setQuota(data.quota);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '一覧の更新に失敗しました。');
    } finally {
      setRefreshing(false);
    }
  };

  const handleCommitRename = async (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    setErrorMsg(null);
    setBusyId(id);
    try {
      const res = await window.fetch(`/api/projects/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || `名前変更に失敗しました (HTTP ${res.status})`);
      }
      const { project } = (await res.json()) as { project: ProjectMetaDto };
      setProjects((prev) => prev.map((p) => (p.id === id ? project : p)));
      setEditingId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '名前変更に失敗しました。');
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (project: ProjectMetaDto) => {
    setErrorMsg(null);
    setBusyId(project.id);
    try {
      const res = await window.fetch(`/api/projects/${encodeURIComponent(project.id)}/duplicate`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: `${project.name} (Copy)` }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || `複製に失敗しました (HTTP ${res.status})`);
      }
      const data = (await res.json()) as { project: ProjectMetaDto; quota: QuotaSummary };
      setProjects((prev) => [data.project, ...prev]);
      setQuota(data.quota);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '複製に失敗しました。');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (project: ProjectMetaDto) => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`「${project.name}」をクラウドから完全に削除しますか？`)
    ) {
      return;
    }
    setErrorMsg(null);
    setBusyId(project.id);
    try {
      const res = await window.fetch(`/api/projects/${encodeURIComponent(project.id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || `削除に失敗しました (HTTP ${res.status})`);
      }
      const data = (await res.json()) as { id: string; quota: QuotaSummary };
      setProjects((prev) => prev.filter((p) => p.id !== data.id));
      setQuota(data.quota);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '削除に失敗しました。');
    } finally {
      setBusyId(null);
    }
  };

  const rawPercent = quota
    ? Math.min(100, Math.round((quota.usedRawBytes / quota.maxTotalRawBytes) * 100))
    : 0;

  return (
    <>
      {/* Hero */}
      <section className="hero-section">
        <span className="hero-badge">
          <Cloud size={13} />
          SchaltFlow Suite Hub
        </span>
        <h1 className="hero-title">論理回路・電気回路図を、ひとつのワークベンチで。</h1>
        <p className="hero-sub">
          未ログインでもローカル保存・PWA でそのまま全機能が使えます。GitHub / Google
          でサインインすると、PC・iPad・スマートフォン間でプロジェクトを安全にクラウド同期できます。
        </p>
      </section>

      {/* App Launcher */}
      <section aria-label="アプリケーション一覧">
        <div className="apps-grid">
          <article className="app-card logic">
            <div className="app-card-head">
              <div className="app-card-title-row">
                <div className="app-icon-box logic">
                  <Cpu size={20} />
                </div>
                <div>
                  <h2>SchaltFlow Logic</h2>
                  <div className="app-path">/logic/</div>
                </div>
              </div>
            </div>
            <p>
              4 値信号 (0/1/X/Z)
              のリアルタイム可視化・階層ライブ拡大表示・波形タイムチャート・Verilog / SystemVerilog
              インポートに対応したモダン論理回路シミュレータ。
            </p>
            <div className="pill-list">
              <span className="tag-pill green">4-State (0/1/X/Z)</span>
              <span className="tag-pill">Verilog / SV</span>
              <span className="tag-pill">PWA</span>
            </div>
            <a href="/logic/" className="launch-btn logic">
              <span>SchaltFlow Logic を開く</span>
              <ArrowUpRight size={15} />
            </a>
          </article>

          <article className="app-card analog">
            <div className="app-card-head">
              <div className="app-card-title-row">
                <div className="app-icon-box analog">
                  <Activity size={20} />
                </div>
                <div>
                  <h2>SchaltFlow Analog</h2>
                  <div className="app-path">/analog/</div>
                </div>
              </div>
            </div>
            <p>
              論文・講義資料品質の電気・電子回路図エディタ。IEC / JIS・IEEE / ANSI
              規格記号切替、シャープ 90° 自動配線、SVG / PNG / CircuiTikZ / Typst 出力に対応。
            </p>
            <div className="pill-list">
              <span className="tag-pill amber">IEC / JIS / IEEE</span>
              <span className="tag-pill">SVG / LaTeX / Typst</span>
              <span className="tag-pill">90° Routing</span>
            </div>
            <a href="/analog/" className="launch-btn analog">
              <span>SchaltFlow Analog を開く</span>
              <ArrowUpRight size={15} />
            </a>
          </article>

          <article className="app-card upcoming">
            <div className="app-card-head">
              <div className="app-card-title-row">
                <div className="app-icon-box digital">
                  <Terminal size={20} />
                </div>
                <div>
                  <h2>SchaltFlow Digital</h2>
                  <div className="app-path">/digital/ · Coming Soon</div>
                </div>
              </div>
            </div>
            <p>
              Rust 製離散イベント HDL シミュレータ＆波形シーク ×
              回路図タイムトラベル検証ツール（将来構想）。
            </p>
            <div className="pill-list">
              <span className="tag-pill">Rust + WASM</span>
              <span className="tag-pill">VCD Time-Travel</span>
            </div>
            <span className="launch-btn disabled">開発予定</span>
          </article>
        </div>
      </section>

      {/* Cloud Sync & Project Management */}
      <section className="panel-card" aria-label="クラウド同期とプロジェクト管理">
        <div className="panel-header">
          <div className="panel-title-group">
            <h2 className="panel-title">
              <HardDrive size={18} color="#38bdf8" />
              <span>クラウドプロジェクト管理</span>
            </h2>
            <p className="panel-desc">
              Cloudflare D1（gzip 圧縮保存）による軽量・高速な個人クラウド同期
            </p>
          </div>
          {user && (
            <button
              type="button"
              className="mini-btn"
              onClick={handleSignOut}
              disabled={authLoading === 'signout'}
            >
              <LogOut size={14} />
              <span>{authLoading === 'signout' ? 'ログアウト中...' : 'ログアウト'}</span>
            </button>
          )}
        </div>

        {errorMsg && <div className="error-banner">{errorMsg}</div>}

        {!user ? (
          <>
            <div className="auth-cta-row">
              <button
                type="button"
                className="oauth-btn primary"
                onClick={() => void handleSocialSignIn('github')}
                disabled={authLoading !== null}
              >
                <span>
                  {authLoading === 'github' ? 'GitHub へ移動中...' : 'GitHub でサインイン'}
                </span>
              </button>
              <button
                type="button"
                className="oauth-btn"
                onClick={() => void handleSocialSignIn('google')}
                disabled={authLoading !== null}
              >
                <span>
                  {authLoading === 'google' ? 'Google へ移動中...' : 'Google でサインイン'}
                </span>
              </button>
            </div>
            <div className="local-first-note">
              <ShieldCheck size={16} color="#38bdf8" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Local-First &amp; パスワードレス設計:</strong>{' '}
                サインインは完全任意です。パスワードは一切保持せず、GitHub / Google OAuth
                と同一オリジンの HttpOnly Cookie のみで安全にセッションを管理します。
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="account-strip">
              <div className="user-info">
                {user.image ? (
                  <img src={user.image} alt={user.name} className="user-avatar" />
                ) : (
                  <div className="user-avatar-fallback">
                    {(user.name || user.email || '?').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="user-name">{user.name}</div>
                  <div className="user-email">{user.email}</div>
                </div>
              </div>

              {quota && (
                <div className="quota-box">
                  <div className="quota-row">
                    <span>
                      プロジェクト数: <strong>{quota.usedProjects}</strong> / {quota.maxProjects} 件
                    </span>
                    <span>
                      容量: <strong>{formatBytes(quota.usedRawBytes)}</strong> /{' '}
                      {formatBytes(quota.maxTotalRawBytes)}
                    </span>
                  </div>
                  <div className="quota-bar" role="progressbar" aria-valuenow={rawPercent}>
                    <div
                      className={`quota-fill ${rawPercent >= 80 ? 'warn' : ''}`}
                      style={{ width: `${rawPercent}%` }}
                    />
                  </div>
                  <div className="quota-row">
                    <span>
                      DB 実保存サイズ (gzip): {formatBytes(quota.usedGzipBytes)} /{' '}
                      {formatBytes(quota.maxTotalGzipBytes)}
                    </span>
                    <span>
                      1 件上限: {formatBytes(quota.maxProjectRawBytes)} (gzip{' '}
                      {formatBytes(quota.maxProjectGzipBytes)})
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="projects-toolbar">
              <div className="filter-tabs" role="tablist" aria-label="アプリ種別フィルタ">
                {(
                  [
                    ['all', 'すべて'],
                    ['logic', 'Logic'],
                    ['analog', 'Analog'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={filter === key}
                    className={`filter-btn ${filter === key ? 'active' : ''}`}
                    onClick={() => setFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="search-group">
                <input
                  type="search"
                  className="search-input"
                  placeholder="プロジェクト名で検索..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button
                  type="button"
                  className="mini-btn"
                  onClick={() => void handleRefresh()}
                  disabled={refreshing}
                  title="最新の一覧を再読み込み"
                >
                  <RefreshCw size={13} />
                  <span>{refreshing ? '更新中...' : '更新'}</span>
                </button>
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="empty-projects">
                <p style={{ margin: '0 0 10px' }}>
                  {projects.length === 0
                    ? 'クラウドに保存されたプロジェクトはまだありません。'
                    : '条件に一致するプロジェクトが見つかりません。'}
                </p>
                <p style={{ margin: 0, fontSize: 12.5 }}>
                  上部のカードから SchaltFlow Logic または Analog を開いて編集・同期を始められます。
                </p>
              </div>
            ) : (
              <div className="projects-list">
                {filteredProjects.map((proj) => {
                  const isEditing = editingId === proj.id;
                  const isBusy = busyId === proj.id;
                  const appBadgeClass =
                    proj.appType === 'logic'
                      ? 'green'
                      : proj.appType === 'analog'
                        ? 'amber'
                        : 'blue';
                  const appLabel: Record<AppType, string> = {
                    logic: 'Logic',
                    analog: 'Analog',
                    digital: 'Digital',
                  };

                  return (
                    <div key={proj.id} className="project-row">
                      <div className="project-meta">
                        <div className="project-name-line">
                          <span className={`tag-pill ${appBadgeClass}`}>
                            {appLabel[proj.appType]}
                          </span>
                          {isEditing ? (
                            <input
                              className="rename-input"
                              value={editingName}
                              autoFocus
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') void handleCommitRename(proj.id);
                                else if (e.key === 'Escape') setEditingId(null);
                              }}
                            />
                          ) : (
                            <span className="project-title">{proj.name}</span>
                          )}
                        </div>
                        <div className="project-sub">
                          <span>更新: {formatTimestamp(proj.updatedAt)}</span>
                          <span>rev {proj.revision}</span>
                          <span>
                            {formatBytes(proj.rawBytes)} (gzip {formatBytes(proj.gzipBytes)})
                          </span>
                        </div>
                      </div>

                      <div className="project-actions">
                        {isEditing ? (
                          <div className="project-actions-secondary">
                            <button
                              type="button"
                              className="mini-btn"
                              disabled={isBusy}
                              onClick={() => void handleCommitRename(proj.id)}
                            >
                              <Check size={13} />
                              <span>保存</span>
                            </button>
                            <button
                              type="button"
                              className="mini-btn"
                              disabled={isBusy}
                              onClick={() => setEditingId(null)}
                            >
                              <X size={13} />
                              <span>取消</span>
                            </button>
                          </div>
                        ) : (
                          <>
                            <a
                              href={getAppEditorUrl(proj.appType, proj.id)}
                              className={`mini-btn project-open-btn ${proj.appType === 'analog' ? 'open-analog' : 'open-logic'}`}
                            >
                              <span>エディタで開く</span>
                              <ArrowUpRight size={13} />
                            </a>
                            <div className="project-actions-secondary">
                              <button
                                type="button"
                                className="mini-btn"
                                disabled={isBusy}
                                onClick={() => {
                                  setEditingId(proj.id);
                                  setEditingName(proj.name);
                                }}
                                title="名前を変更"
                              >
                                <Pencil size={13} />
                                <span>名前変更</span>
                              </button>
                              <button
                                type="button"
                                className="mini-btn"
                                disabled={isBusy}
                                onClick={() => void handleDuplicate(proj)}
                                title="プロジェクトを複製"
                              >
                                <Copy size={13} />
                                <span>複製</span>
                              </button>
                              <button
                                type="button"
                                className="mini-btn danger"
                                disabled={isBusy}
                                onClick={() => void handleDelete(proj)}
                                title="プロジェクトを削除"
                              >
                                <Trash2 size={13} />
                                <span>削除</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
