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
}

export default function DashboardPage() {

  const [siteUrl, setSiteUrl] = useState('');

  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newBotName, setNewBotName] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setProjects(data.projects || []);
      } else {
        console.error('Failed to load projects:', res.status, data);
        alert(
          `Failed to load projects (${res.status}): ${
            data.error || 'Unknown error'
          }`
        );
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
      alert('Failed to load projects: network or server error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newBotName.trim()) return;

    setCreating(true);

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          botName: newBotName.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok && data.botId) {
        setShowCreateModal(false);
        setNewBotName('');
        router.push(`/dashboard/${data.botId}`);
      } else {
        alert(data.error || 'Failed to create project');
      }
    } catch (err) {
      console.error('Error creating project:', err);
      alert('Error creating project');
    } finally {
      setCreating(false);
    }
  };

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
          prev.filter((project) => project.botId !== botId)
        );

        setProjectToDelete(null);
      } else {
        alert(data.error || 'Failed to delete project');
      }
    } catch (err) {
      console.error('Error deleting project:', err);
      alert('Error deleting project');
    } finally {
      setDeletingId(null);
    }
  };

  const activeProjects = projects.filter((project) => project.botActive);
  const inactiveProjects = projects.filter((project) => !project.botActive);

  const filteredProjects = projects.filter((project) =>
    project.botName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (date: string) => {
    if (!date) return 'Recently created';

    try {
      return new Date(date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Recently created';
    }
  };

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
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-200 pb-5 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                My Projects
              </h1>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>

            <p className="text-xs text-slate-500 mt-1">
              Manage your AI assistants and chatbot configurations.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Project
          </button>
        </div>

        {/* =======================================================
            STATS
        ======================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {/* Total */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Total Projects
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {projects.length}
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <Layers3 className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
          </div>

          {/* Active */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Active Bots
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {activeProjects.length}
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                <Activity className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </div>

          {/* Inactive */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Inactive
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {inactiveProjects.length}
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                <Circle className="w-5 h-5 text-slate-500" />
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================
            SEARCH / TOOLBAR
        ======================================================= */}
        {!loading && projects.length > 0 && (
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs mb-5">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="text-[11px] text-slate-400 px-2">
                {filteredProjects.length}{' '}
                {filteredProjects.length === 1 ? 'project' : 'projects'}
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            CONTENT
        ======================================================= */}
        {loading ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-xs flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
              <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              Loading projects
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Fetching your chatbot workspace...
            </p>
          </div>
        ) : projects.length === 0 ? (
          /* =====================================================
             EMPTY STATE
          ===================================================== */
          <div className="bg-white p-10 sm:p-14 rounded-2xl border border-slate-200 shadow-xs text-center">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <Bot className="w-6 h-6" />
            </div>

            <h2 className="text-sm font-bold text-slate-900">
              Build your first AI assistant
            </h2>

            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2 leading-relaxed">
              Create a chatbot, customize its behavior, and embed it into your
              website in just a few steps.
            </p>

            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Your First Project
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          /* =====================================================
             NO SEARCH RESULTS
          ===================================================== */
          <div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-xs text-center">
            <div className="w-10 h-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center mb-3">
              <Search className="w-5 h-5 text-slate-400" />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              No matching projects
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Try searching for a different project name.
            </p>
          </div>
        ) : (
          /* =====================================================
             PROJECT GRID
          ===================================================== */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProjects.map((proj) => (
              <div
                key={proj.botId}
                onClick={() => router.push(`/dashboard/${proj.botId}`)}
                className="group bg-white p-5 rounded-2xl border border-slate-200 shadow-xs cursor-pointer transition-all hover:border-indigo-300 hover:shadow-md"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        proj.botActive
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      <Bot className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                        {proj.botName}
                      </h2>

                      <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                          {siteUrl.trim() && (
      <a
        href={siteUrl.trim()}
        target="_blank"
        rel="noopener noreferrer"
        title={`Open ${siteUrl.trim()}`}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
      >
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    )}
                      </p>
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
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Divider */}
                <div className="border-t border-slate-100 my-5" />

                {/* Card Footer */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 ${
                        proj.botActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          proj.botActive
                            ? 'bg-emerald-500'
                            : 'bg-slate-400'
                        }`}
                      />

                      {proj.botActive ? 'Active' : 'Inactive'}
                    </span>

                    <span className="text-[10px] text-slate-400 truncate">
                      Created {formatDate(proj.createdAt)}
                    </span>
                  </div>

                  <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50 group-hover:bg-indigo-50 text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* =========================================================
          CREATE MODAL
      ========================================================= */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !creating) {
              setShowCreateModal(false);
            }
          }}
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-start justify-between p-6 pb-4">
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
                  <Bot className="w-5 h-5 text-indigo-600" />
                </div>

                <h3 className="text-sm font-bold text-slate-900">
                  Create New Project
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  Give your AI assistant a memorable name.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                disabled={creating}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateProject}>
              <div className="px-6 pb-6">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project Name
                </label>

                <input
                  type="text"
                  placeholder="e.g. Customer Support Bot"
                  value={newBotName}
                  onChange={(e) => setNewBotName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                  required
                  autoFocus
                  disabled={creating}
                />

                <label className="block text-xs font-semibold text-slate-700 mb-1 mt-5">
                  Site URL
                </label>

                <input
                          type="url"
                          placeholder="https://yourclientsite.com"
                          value={siteUrl}
                          onChange={(e) =>
                            setSiteUrl(e.target.value)
                          }
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500"
                        />

                <p className="text-[11px] text-slate-400 mt-1">
                  You can customize the bot&apos;s behavior and appearance after
                  creating it.
                </p>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                  className="px-4 py-2 border border-slate-200 bg-white text-slate-600 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating || !newBotName.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-6">
              <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center mb-4">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>

              <h3 className="text-sm font-bold text-slate-900">
                Delete Project?
              </h3>

              <p className="text-xs text-slate-500 leading-relaxed mt-2">
                You&apos;re about to permanently delete{' '}
                <span className="font-semibold text-slate-800">
                  &quot;{projectToDelete.botName}&quot;
                </span>
                . This action cannot be undone.
              </p>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                disabled={deletingId === projectToDelete.botId}
                className="px-4 py-2 border border-slate-200 bg-white text-slate-600 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteProject}
                disabled={deletingId === projectToDelete.botId}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                {deletingId === projectToDelete.botId ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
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