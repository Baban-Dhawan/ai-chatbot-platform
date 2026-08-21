'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Trash2,
  Plus,
  Bot,
  Loader2,
  LogOut,
  Search,
  ArrowUpRight,
  Activity,
  Layers3,
  Circle,
  X,
  ExternalLink,
} from 'lucide-react';

interface Project {
  botId: string;
  botName: string;
  welcomeMessage: string;
  botActive: boolean;
  createdAt: string;
  siteUrl?: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [newBotName, setNewBotName] = useState('');
  const [siteUrl, setSiteUrl] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [projectToDelete, setProjectToDelete] =
    useState<Project | null>(null);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');

  /* =========================================================
     FETCH PROJECTS
  ========================================================= */

  const fetchProjects = async () => {
    try {
      setLoading(true);

      const res = await fetch('/api/projects', {
        method: 'GET',
        cache: 'no-store',
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setProjects(data.projects || []);
      } else {
        console.error(
          'Failed to load projects:',
          res.status,
          data
        );

        alert(
          `Failed to load projects (${res.status}): ${
            data.error || 'Unknown error'
          }`
        );
      }
    } catch (err) {
      console.error('Failed to load projects:', err);

      alert(
        'Failed to load projects: network or server error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  /* =========================================================
     CREATE PROJECT
  ========================================================= */

  const handleCreateProject = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    const trimmedName = newBotName.trim();
    const trimmedSiteUrl = siteUrl.trim();

    if (!trimmedName) return;

    setCreating(true);

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          botName: trimmedName,
          siteUrl: trimmedSiteUrl,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.botId) {
        setShowCreateModal(false);
        setNewBotName('');
        setSiteUrl('');

        router.push(`/dashboard/${data.botId}`);
      } else {
        alert(
          data.error || 'Failed to create project'
        );
      }
    } catch (err) {
      console.error(
        'Error creating project:',
        err
      );

      alert('Error creating project');
    } finally {
      setCreating(false);
    }
  };

  /* =========================================================
     DELETE PROJECT
  ========================================================= */

  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;

    const botId = projectToDelete.botId;

    setDeletingId(botId);

    try {
      const res = await fetch(
        `/api/projects?botId=${encodeURIComponent(botId)}`,
        {
          method: 'DELETE',
        }
      );

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setProjects((prev) =>
          prev.filter(
            (project) => project.botId !== botId
          )
        );

        setProjectToDelete(null);
      } else {
        alert(
          data.error ||
            'Failed to delete project'
        );
      }
    } catch (err) {
      console.error(
        'Error deleting project:',
        err
      );

      alert('Error deleting project');
    } finally {
      setDeletingId(null);
    }
  };

  /* =========================================================
     HELPERS
  ========================================================= */

  const activeProjects = projects.filter(
    (project) => project.botActive
  );

  const inactiveProjects = projects.filter(
    (project) => !project.botActive
  );

  const filteredProjects = projects.filter(
    (project) =>
      project.botName
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  const formatDate = (date: string) => {
    if (!date) return 'Recently created';

    try {
      return new Date(date).toLocaleDateString(
        undefined,
        {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }
      );
    } catch {
      return 'Recently created';
    }
  };

  const formatSiteUrl = (url?: string) => {
    if (!url) return '';

    return url
      .replace(/^https?:\/\//i, '')
      .replace(/\/$/, '');
  };

  const getSiteHref = (url?: string) => {
    if (!url) return '#';

    return /^https?:\/\//i.test(url)
      ? url
      : `https://${url}`;
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* =========================================================
          TOP NAVIGATION
      ========================================================= */}

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/20">
              <Bot className="h-5 w-5 text-white" />
            </div>

            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900">
                Chatbot Studio
              </div>

              <div className="hidden text-[10px] font-medium text-slate-400 sm:block">
                AI Assistant Platform
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await fetch('/api/auth/logout', {
                  method: 'POST',
                });

                router.push('/');
              }}
              title="Log out"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================
          MAIN
      ========================================================= */}

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* =======================================================
            PAGE HEADER
        ======================================================= */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                My Projects
              </h1>

              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Manage your AI assistants and chatbot
              configurations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setNewBotName('');
              setSiteUrl('');
              setShowCreateModal(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Project
          </button>
        </div>

        {/* =======================================================
            STATS
        ======================================================= */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Total */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Total Projects
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {projects.length}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
                <Layers3 className="h-5 w-5 text-indigo-600" />
              </div>
            </div>
          </div>

          {/* Active */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Active Bots
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {activeProjects.length}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <Activity className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* Inactive */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Inactive
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {inactiveProjects.length}
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                <Circle className="h-5 w-5 text-slate-500" />
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================
            SEARCH / TOOLBAR
        ======================================================= */}

        {!loading && projects.length > 0 && (
          <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
              <div className="relative max-w-md flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) =>
                    setSearchQuery(e.target.value)
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-4 text-xs text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div className="px-2 text-[11px] text-slate-400">
                {filteredProjects.length}{' '}
                {filteredProjects.length === 1
                  ? 'project'
                  : 'projects'}
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            CONTENT
        ======================================================= */}

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 shadow-xs">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              Loading projects
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Fetching your chatbot workspace...
            </p>
          </div>
        ) : projects.length === 0 ? (
          /* =====================================================
             EMPTY STATE
          ===================================================== */

          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs sm:p-14">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Bot className="h-6 w-6" />
            </div>

            <h2 className="text-sm font-bold text-slate-900">
              Build your first AI assistant
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
              Create a chatbot, customize its behavior,
              and embed it into your website in just a few
              steps.
            </p>

            <button
              type="button"
              onClick={() => {
                setNewBotName('');
                setSiteUrl('');
                setShowCreateModal(true);
              }}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Your First Project
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          /* =====================================================
             NO SEARCH RESULTS
          ===================================================== */

          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
              <Search className="h-5 w-5 text-slate-400" />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              No matching projects
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Try searching for a different project name.
            </p>
          </div>
        ) : (
          /* =====================================================
             PROJECT GRID
          ===================================================== */

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredProjects.map((proj) => {
              const formattedUrl = formatSiteUrl(
                proj.siteUrl
              );

              return (
                <div
                  key={proj.botId}
                  onClick={() =>
                    router.push(
                      `/dashboard/${proj.botId}`
                    )
                  }
                  className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-300 hover:shadow-md"
                >
                  {/* Card Header */}

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          proj.botActive
                            ? 'bg-indigo-50 text-indigo-600'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        <Bot className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
                          {proj.botName}
                        </h2>

                        {/* SITE URL */}

                        {formattedUrl ? (
                          <div className="mt-1 flex min-w-0 items-center gap-1.5">
                            <span className="truncate text-[10px] font-mono text-slate-400">
                              {formattedUrl}
                            </span>

                            <a
                              href={getSiteHref(
                                proj.siteUrl
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`Open ${proj.siteUrl}`}
                              onClick={(e) =>
                                e.stopPropagation()
                              }
                              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        ) : (
                          <p className="mt-1 text-[10px] text-slate-300">
                            No website connected
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Delete */}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setProjectToDelete(proj);
                      }}
                      title="Delete project"
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Divider */}

                  <div className="my-5 border-t border-slate-100" />

                  {/* Card Footer */}

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-bold ${
                          proj.botActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            proj.botActive
                              ? 'bg-emerald-500'
                              : 'bg-slate-400'
                          }`}
                        />

                        {proj.botActive
                          ? 'Active'
                          : 'Inactive'}
                      </span>

                      <span className="truncate text-[10px] text-slate-400">
                        Created {formatDate(proj.createdAt)}
                      </span>
                    </div>

                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-600">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* =========================================================
          CREATE MODAL
      ========================================================= */}

      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !creating
            ) {
              setShowCreateModal(false);
              setNewBotName('');
              setSiteUrl('');
            }
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            {/* Header */}

            <div className="flex items-start justify-between p-6 pb-4">
              <div>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
                  <Bot className="h-5 w-5 text-indigo-600" />
                </div>

                <h3 className="text-sm font-bold text-slate-900">
                  Create New Project
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Give your AI assistant a memorable name.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewBotName('');
                  setSiteUrl('');
                }}
                disabled={creating}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}

            <form onSubmit={handleCreateProject}>
              <div className="px-6 pb-6">
                {/* Project Name */}

                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Project Name
                </label>

                <input
                  type="text"
                  placeholder="e.g. Customer Support Bot"
                  value={newBotName}
                  onChange={(e) =>
                    setNewBotName(e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  required
                  autoFocus
                  disabled={creating}
                />

                {/* Site URL */}

                <label className="mb-1 mt-4 block text-xs font-semibold text-slate-700">
                  Site URL
                </label>

                <div className="relative">
                  <input
                    type="url"
                    placeholder="https://yourclientsite.com"
                    value={siteUrl}
                    onChange={(e) =>
                      setSiteUrl(e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 pr-10 text-xs outline-none focus:border-indigo-500"
                    disabled={creating}
                  />

                  {siteUrl.trim() && (
                    <a
                      href={getSiteHref(siteUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open ${siteUrl}`}
                      onClick={(e) =>
                        e.stopPropagation()
                      }
                      className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <p className="mt-5 text-[9px] text-slate-400">
                  The website URL will be saved with this
                  project and can be changed later from the
                  bot configuration page.
                </p>
              </div>

              {/* Footer */}

              <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewBotName('');
                    setSiteUrl('');
                  }}
                  disabled={creating}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    creating ||
                    !newBotName.trim()
                  }
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      Create Project
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          DELETE MODAL
      ========================================================= */}

      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>

              <h3 className="text-sm font-bold text-slate-900">
                Delete Project?
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                You&apos;re about to permanently delete{' '}
                <span className="font-semibold text-slate-800">
                  &quot;{projectToDelete.botName}&quot;
                </span>
                . This action cannot be undone.
              </p>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() =>
                  setProjectToDelete(null)
                }
                disabled={
                  deletingId ===
                  projectToDelete.botId
                }
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteProject}
                disabled={
                  deletingId ===
                  projectToDelete.botId
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {deletingId ===
                projectToDelete.botId ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}