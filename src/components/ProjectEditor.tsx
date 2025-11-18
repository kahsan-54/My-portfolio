import { useState, useRef } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { 
  Image as ImageIcon, 
  Save, 
  X, 
  Bold, 
  Italic, 
  List, 
  Type,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';

interface ProjectEditorProps {
  project?: any;
  accessToken: string;
  onSave: () => void;
  onCancel: () => void;
}

export function ProjectEditor({ project, accessToken, onSave, onCancel }: ProjectEditorProps) {
  const [title, setTitle] = useState(project?.title || '');
  const [category, setCategory] = useState(project?.category || 'Web Design');
  const [client, setClient] = useState(project?.client || '');
  const [year, setYear] = useState(project?.year || new Date().getFullYear().toString());
  const [description, setDescription] = useState(project?.description || '');
  const [content, setContent] = useState(project?.content || '');
  const [image, setImage] = useState(project?.image || '');
  const [tags, setTags] = useState(project?.tags?.join(', ') || '');
  
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/upload-image`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setImage(data.url);
    } catch (err: any) {
      console.error('Image upload error:', err);
      setError(err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const applyFormatting = (format: string) => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    
    if (!selectedText) return;

    let formattedText = '';
    
    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        break;
      case 'heading':
        formattedText = `## ${selectedText}`;
        break;
      case 'list':
        formattedText = selectedText.split('\n').map(line => `• ${line}`).join('\n');
        break;
      default:
        return;
    }

    const newContent = content.substring(0, start) + formattedText + content.substring(end);
    setContent(newContent);
  };

  const handleSave = async () => {
    if (!title || !category) {
      setError('Title and category are required');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const projectData = {
        title,
        category,
        client,
        year,
        description,
        content,
        image,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      };

      const url = project
        ? `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/projects/${project.id}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/projects`;

      const response = await fetch(url, {
        method: project ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(projectData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Save failed');
      }

      onSave();
    } catch (err: any) {
      console.error('Save error:', err);
      setError(err.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="min-h-screen px-4 py-8 flex items-center justify-center">
        <motion.div
          className="bg-white w-full max-w-4xl border-2 border-black"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {/* Header */}
          <div className="border-b-2 border-black p-6 flex items-center justify-between">
            <h2 className="text-3xl">{project ? 'Edit Project' : 'New Project'}</h2>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Editor */}
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Image Upload */}
            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Project Image</label>
              <div className="space-y-3">
                {image && (
                  <div className="relative border-2 border-black">
                    <img src={image} alt="Project" className="w-full h-64 object-cover" />
                    <button
                      onClick={() => setImage('')}
                      className="absolute top-2 right-2 bg-black text-white p-2 hover:bg-gray-800"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full border-2 border-black px-6 py-4 hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-2 disabled:bg-gray-200 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <ImageIcon size={20} />
                      {image ? 'Change Image' : 'Upload Image'}
                    </>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="Project Name"
                />
              </div>

              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option>Web Design</option>
                  <option>Mobile App</option>
                  <option>Branding</option>
                  <option>UI/UX</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Client</label>
                <input
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="Client Name"
                />
              </div>

              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Year</label>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="2024"
                />
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Tags (comma-separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="design, mobile, minimal"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Short Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black resize-none"
                placeholder="Brief project description for the card view..."
              />
            </div>

            {/* Rich Content Editor */}
            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Project Content</label>
              
              {/* Formatting Toolbar */}
              <div className="flex gap-2 mb-2 border-2 border-black p-2 bg-gray-50">
                <button
                  onClick={() => applyFormatting('bold')}
                  className="p-2 hover:bg-white border border-transparent hover:border-black transition-colors"
                  title="Bold"
                >
                  <Bold size={18} />
                </button>
                <button
                  onClick={() => applyFormatting('italic')}
                  className="p-2 hover:bg-white border border-transparent hover:border-black transition-colors"
                  title="Italic"
                >
                  <Italic size={18} />
                </button>
                <button
                  onClick={() => applyFormatting('heading')}
                  className="p-2 hover:bg-white border border-transparent hover:border-black transition-colors"
                  title="Heading"
                >
                  <Type size={18} />
                </button>
                <button
                  onClick={() => applyFormatting('list')}
                  className="p-2 hover:bg-white border border-transparent hover:border-black transition-colors"
                  title="List"
                >
                  <List size={18} />
                </button>
              </div>

              <textarea
                ref={contentRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={12}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black resize-none font-mono text-sm"
                placeholder="Write your project details here. Use markdown-style formatting:&#10;&#10;## Headings&#10;**Bold text**&#10;*Italic text*&#10;• Bullet points"
              />
              
              <p className="text-xs text-gray-500 mt-2">
                Tip: Select text and use the formatting buttons above
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-600 px-4 py-3 text-red-600">
                {error}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="border-t-2 border-black p-6 flex gap-4 justify-end">
            <button
              onClick={onCancel}
              className="px-6 py-3 border-2 border-black hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 bg-black text-white hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={20} />
                  {project ? 'Update' : 'Create'} Project
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
