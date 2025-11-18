import { useState, useEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ArrowUpRight, X, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Project {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  content?: string;
  image: string;
  tags: string[];
  client?: string;
  role?: string;
  duration?: string;
}

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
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

      if (response.ok) {
        setProjects(data.projects || []);
      }
    } catch (err) {
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(projects.map(p => p.category)))];

  const filteredProjects = selectedCategory === 'All' 
    ? projects 
    : projects.filter(p => p.category === selectedCategory);

  // Format content with basic markdown-style rendering
  const formatContent = (content: string) => {
    if (!content) return '';
    
    return content
      .split('\n')
      .map(line => {
        // Headings
        if (line.startsWith('## ')) {
          return `<h3 class="text-2xl mt-6 mb-3">${line.substring(3)}</h3>`;
        }
        // Bold
        line = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        // Italic
        line = line.replace(/\*(.+?)\*/g, '<em>$1</em>');
        // Bullets
        if (line.startsWith('• ')) {
          return `<li class="ml-4">${line.substring(2)}</li>`;
        }
        // Paragraphs
        if (line.trim()) {
          return `<p class="mb-4">${line}</p>`;
        }
        return '';
      })
      .join('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={48} className="animate-spin" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="min-h-screen px-8 md:px-16 lg:px-24 py-16 flex items-center justify-center">
        <div className="text-center max-w-2xl">
          <h1 className="text-5xl md:text-7xl tracking-tight mb-6">NO PROJECTS YET</h1>
          <p className="text-xl text-gray-600">
            Projects will appear here once they are added through the admin panel.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-8 md:px-16 lg:px-24 py-16">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-16">
        <motion.div 
          className="flex items-center gap-4 mb-8"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="h-px w-16 bg-black" />
          <span className="text-sm tracking-widest uppercase">Selected Work</span>
        </motion.div>
        <motion.h1 
          className="text-5xl md:text-7xl tracking-tight mb-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          PROJECTS
        </motion.h1>
        <motion.p 
          className="text-xl text-gray-600 max-w-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          A collection of recent projects showcasing my approach to solving complex design challenges.
        </motion.p>
      </div>

      {/* Filter */}
      <motion.div 
        className="max-w-7xl mx-auto mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <div className="flex flex-wrap gap-4">
          {categories.map((category, index) => (
            <motion.button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2 border transition-colors ${
                selectedCategory === category
                  ? 'bg-black text-white border-black'
                  : 'border-gray-300 hover:border-black'
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 + index * 0.05 }}
            >
              {category}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Projects Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredProjects.map((project, index) => (
          <motion.div
            key={project.id}
            className="group cursor-pointer"
            onClick={() => setSelectedProject(project)}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
          >
            <div className="relative overflow-hidden bg-gray-100 aspect-[4/3] mb-4">
              <ImageWithFallback
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity" />
              <div className="absolute top-4 right-4 bg-white w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowUpRight size={20} />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl">{project.title}</h3>
                <span className="text-sm text-gray-500">{project.year}</span>
              </div>
              <p className="text-gray-600">{project.category}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-8 overflow-y-auto">
          <div className="bg-white max-w-5xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-8 flex justify-between items-center">
              <h2 className="text-3xl">{selectedProject.title}</h2>
              <button
                onClick={() => setSelectedProject(null)}
                className="p-2 hover:bg-gray-100 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8">
              <div className="mb-8">
                <ImageWithFallback
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="w-full aspect-[16/9] object-cover"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                <div>
                  <div className="text-sm text-gray-500 mb-2 tracking-wide uppercase">Role</div>
                  <div>{selectedProject.role}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-2 tracking-wide uppercase">Duration</div>
                  <div>{selectedProject.duration}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-2 tracking-wide uppercase">Year</div>
                  <div>{selectedProject.year}</div>
                </div>
              </div>

              <div className="mb-8">
                <div className="text-sm text-gray-500 mb-4 tracking-wide uppercase">About</div>
                <p className="text-lg leading-relaxed">{selectedProject.description}</p>
              </div>

              <div>
                <div className="text-sm text-gray-500 mb-4 tracking-wide uppercase">Tags</div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.tags.map((tag) => (
                    <span key={tag} className="px-4 py-2 bg-black text-white text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {selectedProject.content && (
                <div className="mt-8">
                  <div className="text-sm text-gray-500 mb-4 tracking-wide uppercase">Content</div>
                  <div dangerouslySetInnerHTML={{ __html: formatContent(selectedProject.content) }} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}