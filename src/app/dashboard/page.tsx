'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Plus, Bot, Loader2 } from 'lucide-react';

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
  
  // Custom Delete Modal State
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

// Fetch list of existing projects
  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setProjects(data.projects || []);
      } else {
        // Surface the real reason instead of silently showing "No projects found"
        console.error('Failed to load projects:', res.status, data);
        alert(`Failed to load projects (${res.status}): ${data.error || 'Unknown error'}`);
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

  // Handle new project creation
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBotName.trim()) return;
    setCreating(true);

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botName: newBotName.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.botId) {
        setShowCreateModal(false);
        setNewBotName('');
        // Redirect directly to the newly created bot's config page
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

  // Handle project deletion execution
  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;
    const botId = projectToDelete.botId;

    setDeletingId(botId);

    try {
      const res = await fetch(`/api/projects?botId=${encodeURIComponent(botId)}`, {
        method: 'DELETE',
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.botId !== botId));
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create New Project
            </button>
            <button
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' });
                router.push('/');
              }}
              className="inline-flex items-center justify-center px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
            >
              Log out
            </button>
          </div>

        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Chatbot Projects</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage and configure your custom live chat assistants</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create New Project
          </button>
        </div>

        {/* Projects List Grid */}
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-8">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
              <Bot className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No projects found</p>
            <p className="text-xs text-slate-400">Click the button above to create your first chatbot project.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <div
                key={proj.botId}
                onClick={() => router.push(`/dashboard/${proj.botId}`)}
                className="group relative bg-white border border-slate-200 hover:border-indigo-400 p-5 rounded-2xl cursor-pointer transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
              >
                {/* Top Row: Name, Status & Delete Button */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">
                        {proj.botName}
                      </h2>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          proj.botActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {proj.botActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-400 truncate">ID: {proj.botId}</p>
                  </div>

                  {/* Isolated Delete Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation(); // Prevents navigating to config page
                      setProjectToDelete(proj);
                    }}
                    title="Delete project"
                    className="z-10 p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Project Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex justify-center items-center p-4 z-50">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-800">Create New Project</h3>
              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Project / Bot Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Customer Support Bot"
                    value={newBotName}
                    onChange={(e) => setNewBotName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs outline-none focus:border-indigo-500"
                    required
                    autoFocus
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {creating ? 'Creating...' : 'Create Project'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Custom Confirmation Delete Modal */}
        {projectToDelete && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex justify-center items-center p-4 z-50">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Delete Project?</h3>
                <p className="text-xs text-slate-500">
                  Are you sure you want to delete <span className="font-semibold text-slate-800">"{projectToDelete.botName}"</span>? This action cannot be undone.
                </p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProjectToDelete(null)}
                  disabled={deletingId === projectToDelete.botId}
                  className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteProject}
                  disabled={deletingId === projectToDelete.botId}
                  className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deletingId === projectToDelete.botId ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Delete'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}