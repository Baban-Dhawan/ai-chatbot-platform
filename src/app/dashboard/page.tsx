'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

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
  const [showModal, setShowModal] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch list of existing projects
  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data.projects || []);
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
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
    setCreating(true);

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botName: newBotName.trim() || 'New Chatbot' }),
      });

      const data = await res.json();

      if (res.ok && data.botId) {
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

  // Handle project deletion
  const handleDeleteProject = async (e: React.MouseEvent, botId: string, botName: string) => {
    e.stopPropagation(); // prevent the card's onClick (navigation) from firing

    const confirmed = window.confirm(
      `Delete "${botName}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(botId);

    try {
      const res = await fetch(`/api/projects?botId=${encodeURIComponent(botId)}`, {
        method: 'DELETE',
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.botId !== botId));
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
    <div className="min-h-screen bg-slate-50 text-slate-900 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex justify-between items-center border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">My Chatbot Projects</h1>
            <p className="text-xs text-slate-500">Manage and configure your custom live chat assistants</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-xs"
          >
            + Create New Project
          </button>
        </div>

        {/* Projects List Grid */}
        {loading ? (
          <p className="text-xs text-slate-400">Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-600">No projects found</p>
            <p className="text-xs text-slate-400">Click the button above to create your first chatbot project.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <div
                key={proj.botId}
                onClick={() => router.push(`/dashboard/${proj.botId}`)}
                className="relative bg-white border border-slate-200 hover:border-indigo-500 p-5 rounded-2xl cursor-pointer transition-all shadow-xs hover:shadow-md space-y-2"
              >
                <div className="flex justify-between items-center">
                  <h2 className="text-sm font-bold text-slate-800 pr-6">{proj.botName}</h2>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      proj.botActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {proj.botActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-400">ID: {proj.botId}</p>

                {/* Delete button */}
                <button
                  onClick={(e) => handleDeleteProject(e, proj.botId, proj.botName)}
                  disabled={deletingId === proj.botId}
                  title="Delete project"
                  aria-label={`Delete ${proj.botName}`}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deletingId === proj.botId ? (
                    <span className="text-[10px] font-semibold px-1">...</span>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Create Project Modal */}
        {showModal && (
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
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors"
                  >
                    {creating ? 'Creating...' : 'Create Project'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}