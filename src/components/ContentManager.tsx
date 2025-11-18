import { useState, useEffect } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Save, Loader2, Home as HomeIcon, User, Mail, Plus, X } from 'lucide-react';
import { motion } from 'motion/react';

interface ContentManagerProps {
  accessToken: string;
}

export function ContentManager({ accessToken }: ContentManagerProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'about' | 'contact'>('home');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Home content
  const [homeContent, setHomeContent] = useState({
    heading: 'UI/UX DESIGNER',
    subtext: 'Creating meaningful digital experiences through thoughtful design and user-centered solutions.',
    yearsExperience: '5',
    projectsCompleted: '50',
    clients: '30',
  });

  // About content
  const [aboutContent, setAboutContent] = useState({
    title: 'About Me',
    intro: "I'm a UI/UX designer passionate about creating intuitive and beautiful digital experiences.",
    sections: [
      {
        id: '1',
        heading: 'My Approach',
        content: 'I believe in user-centered design that balances aesthetics with functionality.',
      },
      {
        id: '2',
        heading: 'Experience',
        content: '5+ years designing for startups and established companies.',
      },
    ],
    skills: ['UI Design', 'UX Research', 'Prototyping', 'Design Systems', 'Figma', 'Adobe XD'],
  });

  // Contact content
  const [contactContent, setContactContent] = useState({
    heading: "Let's Work Together",
    subtext: "Have a project in mind? I'd love to hear about it. Get in touch and let's create something amazing.",
    email: 'hello@designer.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    socialLinks: [
      { platform: 'LinkedIn', url: 'https://linkedin.com' },
      { platform: 'Dribbble', url: 'https://dribbble.com' },
      { platform: 'Behance', url: 'https://behance.net' },
    ],
  });

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const [homeRes, aboutRes, contactRes] = await Promise.all([
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/content/home`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/content/about`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/content/contact`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }),
      ]);

      const [homeData, aboutData, contactData] = await Promise.all([
        homeRes.json(),
        aboutRes.json(),
        contactRes.json(),
      ]);

      if (homeData.content) setHomeContent(homeData.content);
      if (aboutData.content) setAboutContent(aboutData.content);
      if (contactData.content) setContactContent(contactData.content);
    } catch (err) {
      console.error('Error fetching content:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      let contentData;
      let page;

      if (activeTab === 'home') {
        contentData = homeContent;
        page = 'home';
      } else if (activeTab === 'about') {
        contentData = aboutContent;
        page = 'about';
      } else {
        contentData = contactContent;
        page = 'contact';
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/content/${page}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify(contentData),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to save content');
      }

      setSuccess('Content saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      console.error('Save error:', err);
      setError(err.message || 'Failed to save content');
    } finally {
      setSaving(false);
    }
  };

  const addAboutSection = () => {
    setAboutContent({
      ...aboutContent,
      sections: [
        ...aboutContent.sections,
        { id: Date.now().toString(), heading: 'New Section', content: '' },
      ],
    });
  };

  const removeAboutSection = (id: string) => {
    setAboutContent({
      ...aboutContent,
      sections: aboutContent.sections.filter(s => s.id !== id),
    });
  };

  const updateAboutSection = (id: string, field: 'heading' | 'content', value: string) => {
    setAboutContent({
      ...aboutContent,
      sections: aboutContent.sections.map(s =>
        s.id === id ? { ...s, [field]: value } : s
      ),
    });
  };

  const addSkill = () => {
    const newSkill = prompt('Enter skill name:');
    if (newSkill) {
      setAboutContent({
        ...aboutContent,
        skills: [...aboutContent.skills, newSkill],
      });
    }
  };

  const removeSkill = (index: number) => {
    setAboutContent({
      ...aboutContent,
      skills: aboutContent.skills.filter((_, i) => i !== index),
    });
  };

  const addSocialLink = () => {
    setContactContent({
      ...contactContent,
      socialLinks: [
        ...contactContent.socialLinks,
        { platform: 'New Platform', url: 'https://' },
      ],
    });
  };

  const removeSocialLink = (index: number) => {
    setContactContent({
      ...contactContent,
      socialLinks: contactContent.socialLinks.filter((_, i) => i !== index),
    });
  };

  const updateSocialLink = (index: number, field: 'platform' | 'url', value: string) => {
    setContactContent({
      ...contactContent,
      socialLinks: contactContent.socialLinks.map((link, i) =>
        i === index ? { ...link, [field]: value } : link
      ),
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 size={48} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b-2 border-black">
        <button
          onClick={() => setActiveTab('home')}
          className={`px-6 py-3 flex items-center gap-2 transition-colors ${
            activeTab === 'home'
              ? 'bg-black text-white'
              : 'hover:bg-gray-100'
          }`}
        >
          <HomeIcon size={20} />
          Home Page
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-6 py-3 flex items-center gap-2 transition-colors ${
            activeTab === 'about'
              ? 'bg-black text-white'
              : 'hover:bg-gray-100'
          }`}
        >
          <User size={20} />
          About Page
        </button>
        <button
          onClick={() => setActiveTab('contact')}
          className={`px-6 py-3 flex items-center gap-2 transition-colors ${
            activeTab === 'contact'
              ? 'bg-black text-white'
              : 'hover:bg-gray-100'
          }`}
        >
          <Mail size={20} />
          Contact Page
        </button>
      </div>

      {/* Content Editor */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'home' && (
          <div className="space-y-6">
            <h2 className="text-2xl mb-6">Home Page Content</h2>

            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Main Heading</label>
              <input
                type="text"
                value={homeContent.heading}
                onChange={(e) => setHomeContent({ ...homeContent, heading: e.target.value })}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Subtext</label>
              <textarea
                value={homeContent.subtext}
                onChange={(e) => setHomeContent({ ...homeContent, subtext: e.target.value })}
                rows={3}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black resize-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Years Experience</label>
                <input
                  type="text"
                  value={homeContent.yearsExperience}
                  onChange={(e) => setHomeContent({ ...homeContent, yearsExperience: e.target.value })}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Projects Completed</label>
                <input
                  type="text"
                  value={homeContent.projectsCompleted}
                  onChange={(e) => setHomeContent({ ...homeContent, projectsCompleted: e.target.value })}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Happy Clients</label>
                <input
                  type="text"
                  value={homeContent.clients}
                  onChange={(e) => setHomeContent({ ...homeContent, clients: e.target.value })}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-6">
            <h2 className="text-2xl mb-6">About Page Content</h2>

            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Title</label>
              <input
                type="text"
                value={aboutContent.title}
                onChange={(e) => setAboutContent({ ...aboutContent, title: e.target.value })}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Introduction</label>
              <textarea
                value={aboutContent.intro}
                onChange={(e) => setAboutContent({ ...aboutContent, intro: e.target.value })}
                rows={3}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black resize-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm uppercase tracking-wide">Content Sections</label>
                <button
                  onClick={addAboutSection}
                  className="border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-colors flex items-center gap-2 text-sm"
                >
                  <Plus size={16} />
                  Add Section
                </button>
              </div>

              <div className="space-y-4">
                {aboutContent.sections.map((section) => (
                  <div key={section.id} className="border-2 border-gray-300 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <input
                        type="text"
                        value={section.heading}
                        onChange={(e) => updateAboutSection(section.id, 'heading', e.target.value)}
                        className="flex-1 border border-black px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                        placeholder="Section heading"
                      />
                      <button
                        onClick={() => removeAboutSection(section.id)}
                        className="ml-2 p-2 text-red-600 hover:bg-red-50"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    <textarea
                      value={section.content}
                      onChange={(e) => updateAboutSection(section.id, 'content', e.target.value)}
                      rows={3}
                      className="w-full border border-black px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black resize-none"
                      placeholder="Section content"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm uppercase tracking-wide">Skills</label>
                <button
                  onClick={addSkill}
                  className="border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-colors flex items-center gap-2 text-sm"
                >
                  <Plus size={16} />
                  Add Skill
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {aboutContent.skills.map((skill, index) => (
                  <div
                    key={index}
                    className="bg-black text-white px-4 py-2 flex items-center gap-2"
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(index)}
                      className="hover:text-red-300"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-6">
            <h2 className="text-2xl mb-6">Contact Page Content</h2>

            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Heading</label>
              <input
                type="text"
                value={contactContent.heading}
                onChange={(e) => setContactContent({ ...contactContent, heading: e.target.value })}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">Subtext</label>
              <textarea
                value={contactContent.subtext}
                onChange={(e) => setContactContent({ ...contactContent, subtext: e.target.value })}
                rows={3}
                className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Email</label>
                <input
                  type="email"
                  value={contactContent.email}
                  onChange={(e) => setContactContent({ ...contactContent, email: e.target.value })}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Phone</label>
                <input
                  type="tel"
                  value={contactContent.phone}
                  onChange={(e) => setContactContent({ ...contactContent, phone: e.target.value })}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-sm mb-2 uppercase tracking-wide">Location</label>
                <input
                  type="text"
                  value={contactContent.location}
                  onChange={(e) => setContactContent({ ...contactContent, location: e.target.value })}
                  className="w-full border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm uppercase tracking-wide">Social Links</label>
                <button
                  onClick={addSocialLink}
                  className="border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-colors flex items-center gap-2 text-sm"
                >
                  <Plus size={16} />
                  Add Link
                </button>
              </div>

              <div className="space-y-3">
                {contactContent.socialLinks.map((link, index) => (
                  <div key={index} className="flex gap-3 items-center">
                    <input
                      type="text"
                      value={link.platform}
                      onChange={(e) => updateSocialLink(index, 'platform', e.target.value)}
                      className="w-1/3 border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                      placeholder="Platform"
                    />
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                      className="flex-1 border-2 border-black px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
                      placeholder="URL"
                    />
                    <button
                      onClick={() => removeSocialLink(index)}
                      className="p-3 border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border-2 border-red-600 px-4 py-3 text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border-2 border-green-600 px-4 py-3 text-green-600">
            {success}
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end pt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-black text-white px-8 py-4 hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={20} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}