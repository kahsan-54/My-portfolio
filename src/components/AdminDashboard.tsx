import { useState, useEffect } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ProjectEditor } from './ProjectEditor';
import { ContentManager } from './ContentManager';
import { 
  Plus, 
  LogOut, 
  Edit, 
  Trash2, 
  Eye, 
  Loader2,
  Briefcase,
  Image as ImageIcon,
  FileText
} from 'lucide-react';
import { motion } from 'motion/react';

interface AdminDashboardProps {
  accessToken: string;
  userName: string;
  onLogout: () => void;
}

export function AdminDashboard({ accessToken, userName, onLogout }: AdminDashboardProps) {
  const [activeView, setActiveView] = useState<'projects' | 'content'>('projects');
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/projects`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch projects');
      }

      setProjects(data.projects || []);
    } catch (err: any) {
      console.error('Fetch projects error:', err);
      setError(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/projects/${projectId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Delete failed');
      }

      await fetchProjects();
    } catch (err: any) {
      console.error('Delete error:', err);
      alert(err.message || 'Failed to delete project');
    }
  };

  const handleEditProject = (project: any) => {
    setEditingProject(project);
    setShowEditor(true);
  };

  const handleNewProject = () => {
    setEditingProject(null);
    setShowEditor(true);
  };

  const handleSaveComplete = async () => {
    setShowEditor(false);
    setEditingProject(null);
    await fetchProjects();
  };

  const handleLogout = () => {
    onLogout();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl mb-2">Control Center</h1>
              <p className="text-gray-600">Welcome back, {userName}</p>
            </div>
            <div className="flex items-center gap-4">
              {activeView === 'projects' && (
                <button
                  onClick={handleNewProject}
                  className="bg-black text-white px-6 py-3 flex items-center gap-2 hover:bg-gray-800 transition-colors"
                >
                  <Plus size={20} />
                  New Project
                </button>
              )}
              <button
                onClick={handleLogout}
                className="border-2 border-black px-6 py-3 flex items-center gap-2 hover:bg-black hover:text-white transition-colors"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setActiveView('projects')}
              className={`px-6 py-3 flex items-center gap-2 transition-colors ${
                activeView === 'projects'
                  ? 'bg-black text-white'
                  : 'border-2 border-black hover:bg-gray-100'
              }`}
            >
              <Briefcase size={20} />
              Projects
            </button>
            <button
              onClick={() => setActiveView('content')}
              className={`px-6 py-3 flex items-center gap-2 transition-colors ${
                activeView === 'content'
                  ? 'bg-black text-white'
                  : 'border-2 border-black hover:bg-gray-100'
              }`}
            >
              <FileText size={20} />
              Page Content
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      {activeView === 'projects' && (
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <motion.div
              className="border-2 border-black p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center justify-between mb-4">
                <Briefcase size={32} />
                <div className="text-4xl">{projects.length}</div>
              </div>
              <div className="text-sm text-gray-600 uppercase tracking-wide">Total Projects</div>
            </motion.div>

            <motion.div
              className="border-2 border-black p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-4">
                <ImageIcon size={32} />
                <div className="text-4xl">
                  {projects.filter(p => p.image).length}
                </div>
              </div>
              <div className="text-sm text-gray-600 uppercase tracking-wide">With Images</div>
            </motion.div>

            <motion.div
              className="border-2 border-black p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-4">
                <Eye size={32} />
                <div className="text-4xl">
                  {new Set(projects.map(p => p.category)).size}
                </div>
              </div>
              <div className="text-sm text-gray-600 uppercase tracking-wide">Categories</div>
            </motion.div>
          </div>

          {/* Projects List */}
          <div>
            <h2 className="text-2xl mb-6">Your Projects</h2>

            {error && (
              <div className="bg-red-50 border-2 border-red-600 px-4 py-3 text-red-600 mb-6">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 size={48} className="animate-spin" />
              </div>
            ) : projects.length === 0 ? (
              <motion.div
                className="border-2 border-dashed border-gray-300 p-16 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Briefcase size={64} className="mx-auto mb-4 text-gray-400" />
                <h3 className="text-2xl mb-2">No projects yet</h3>
                <p className="text-gray-600 mb-6">Create your first project to get started</p>
                <button
                  onClick={handleNewProject}
                  className="bg-black text-white px-8 py-3 inline-flex items-center gap-2 hover:bg-gray-800 transition-colors"
                >
                  <Plus size={20} />
                  Create Project
                </button>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {projects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    className="border-2 border-black p-6 hover:shadow-lg transition-shadow"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className="flex gap-6">
                      {/* Thumbnail */}
                      {project.image ? (
                        <div className="w-48 h-32 border-2 border-black flex-shrink-0">
                          <img
                            src={project.image}
                            alt={project.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-48 h-32 border-2 border-black flex-shrink-0 bg-gray-100 flex items-center justify-center">
                          <ImageIcon size={32} className="text-gray-400" />
                        </div>
                      )}

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-2xl mb-1">{project.title}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span className="uppercase tracking-wide">{project.category}</span>
                              {project.client && <span>• {project.client}</span>}
                              {project.year && <span>• {project.year}</span>}
                            </div>
                          </div>
                        </div>
                        
                        {project.description && (
                          <p className="text-gray-600 mb-3 line-clamp-2">{project.description}</p>
                        )}

                        {project.tags && project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {project.tags.map((tag: string, i: number) => (
                              <span
                                key={i}
                                className="text-xs border border-black px-2 py-1 uppercase tracking-wide"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditProject(project)}
                            className="border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-colors flex items-center gap-2 text-sm"
                          >
                            <Edit size={16} />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProject(project.id)}
                            className="border-2 border-red-600 text-red-600 px-4 py-2 hover:bg-red-600 hover:text-white transition-colors flex items-center gap-2 text-sm"
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content Manager */}
      {activeView === 'content' && (
        <div className="max-w-7xl mx-auto px-8 py-8">
          <ContentManager accessToken={accessToken} />
        </div>
      )}

      {/* Editor Modal */}
      {showEditor && (
        <ProjectEditor
          project={editingProject}
          accessToken={accessToken}
          onSave={handleSaveComplete}
          onCancel={() => {
            setShowEditor(false);
            setEditingProject(null);
          }}
        />
      )}
    </div>
  );
}