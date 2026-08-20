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
  MoreHorizontal,
  Activity,
  Layers3,
  CircleCheck,
  Circle,
  X,
} from 'lucide-react';

interface Project {
  botId: string;
  botName: string;
  welcomeMessage: string;
  botActive: boolean;
  createdAt: string;
}

export default function DashboardPage() {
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
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      {/* Background decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl" />
        <div className="absolute top-[45%] -left-40 w-96 h-96 bg-violet-200/20 rounded-full blur-3xl" />
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Bot className="w-5 h-5 text-white" />
            </div>

            <div>
              <div className="font-bold text-sm text-slate-900">
                Chatbot Studio
              </div>
              <div className="hidden sm:block text-[10px] text-slate-400">
                AI Assistant Platform
              </div>
            </div>
          </div>

          {/* Navigation Actions */}
          <div className="flex items-center gap-2">

            <button
              onClick={async () => {
                await fetch('/api/auth/logout', {
                  method: 'POST',
                });

                router.push('/');
              }}
              title="Log out"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
                Workspace
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              My Projects
            </h1>

            <p className="mt-2 text-sm text-slate-500 max-w-xl">
              Create, manage, and configure your AI-powered chat assistants
              from one place.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Project
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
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

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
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

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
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

        {/* Search / Toolbar */}
        {!loading && projects.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-5">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-4 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 placeholder:text-slate-400 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div className="text-[11px] text-slate-400">
              {filteredProjects.length}{' '}
              {filteredProjects.length === 1 ? 'project' : 'projects'}
            </div>
          </div>
        )}

        {/* Projects */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center">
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
          /* Empty State */
          <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-10 sm:p-16 text-center shadow-sm">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-40 bg-indigo-100/50 blur-3xl rounded-full" />

            <div className="relative">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 border border-indigo-100 flex items-center justify-center mb-5">
                <Bot className="w-7 h-7 text-indigo-600" />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Build your first AI assistant
              </h2>

              <p className="text-sm text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
                Create a chatbot, customize its behavior, and embed it into
                your website in just a few steps.
              </p>

              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-px cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Create Your First Project
              </button>
            </div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 flex items-center justify-center mb-3">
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProjects.map((proj) => (
              <div
                key={proj.botId}
                onClick={() => router.push(`/dashboard/${proj.botId}`)}
                className="group relative bg-white border border-slate-200/90 rounded-2xl p-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-xl hover:shadow-slate-900/[0.06]"
              >
                {/* Card top */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        proj.botActive
                          ? 'bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      <Bot className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">
                          {proj.botName}
                        </h2>
                      </div>

                      <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                        {proj.botId}
                      </p>
                    </div>
                  </div>

                  {/* More / delete */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setProjectToDelete(proj);
                    }}
                    title="Delete project"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {/* Divider */}
                <div className="border-t border-slate-100 my-5" />

                {/* Card bottom */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold ${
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

                    <span className="text-[10px] text-slate-400">
                      Created {formatDate(proj.createdAt)}
                    </span>
                  </div>

                  <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-50 group-hover:bg-indigo-50 text-slate-400 group-hover:text-indigo-600 transition-colors">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !creating) {
              setShowCreateModal(false);
            }
          }}
        >
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
            {/* Modal header */}
            <div className="flex items-start justify-between p-6 pb-4">
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
                  <Bot className="w-5 h-5 text-indigo-600" />
                </div>

                <h3 className="text-base font-bold text-slate-900">
                  Create new project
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

            <form onSubmit={handleCreateProject}>
              <div className="px-6 pb-6">
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-2">
                  Project name
                </label>

                <input
                  type="text"
                  placeholder="e.g. Customer Support Bot"
                  value={newBotName}
                  onChange={(e) => setNewBotName(e.target.value)}
                  className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all placeholder:text-slate-400"
                  required
                  autoFocus
                  disabled={creating}
                />

                <p className="text-[10px] text-slate-400 mt-2">
                  You can customize the bot's behavior and appearance after
                  creating it.
                </p>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                  className="px-4 py-2.5 border border-slate-200 bg-white text-slate-600 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating || !newBotName.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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

      {/* Delete Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-6">
              <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center mb-4">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>

              <h3 className="text-base font-bold text-slate-900">
                Delete project?
              </h3>

              <p className="text-xs text-slate-500 leading-relaxed mt-2">
                You're about to permanently delete{' '}
                <span className="font-semibold text-slate-800">
                  "{projectToDelete.botName}"
                </span>
                . This action cannot be undone.
              </p>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                disabled={deletingId === projectToDelete.botId}
                className="px-4 py-2.5 border border-slate-200 bg-white text-slate-600 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteProject}
                disabled={deletingId === projectToDelete.botId}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer disabled:opacity-50"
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