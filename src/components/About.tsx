import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const defaultContent = {
  title: 'About Me',
  intro: 'I\'m a UI/UX designer passionate about creating intuitive and beautiful digital experiences.',
  sections: [
    {
      id: '1',
      heading: 'My Approach',
      content: 'I believe in user-centered design that balances aesthetics with functionality.',
    },
  ],
  skills: ['UI Design', 'UX Research', 'Prototyping', 'Design Systems', 'Figma', 'Adobe XD'],
};

export function About() {
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/content/about`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }
      );

      const data = await response.json();

      if (data.content) {
        setContent(data.content);
      }
    } catch (err) {
      console.error('Error fetching about content:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={48} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-8 md:px-16 lg:px-24 py-16">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-20">
          <motion.div 
            className="flex items-center gap-4 mb-8"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="h-px w-16 bg-black" />
            <span className="text-sm tracking-widest uppercase">{content.title}</span>
          </motion.div>
          <motion.h1 
            className="text-5xl md:text-7xl tracking-tight mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {content.title.toUpperCase()}
          </motion.h1>
          <motion.p 
            className="text-xl md:text-2xl text-gray-600 max-w-3xl leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {content.intro}
          </motion.p>
        </div>

        {/* Dynamic Sections */}
        {content.sections && content.sections.length > 0 && (
          <div className="mb-20">
            <div className="space-y-12">
              {content.sections.map((section, index) => (
                <motion.div
                  key={section.id}
                  className="border-l-4 border-black pl-8"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                >
                  <h2 className="text-3xl mb-4 tracking-tight">{section.heading}</h2>
                  <p className="text-xl text-gray-600 leading-relaxed whitespace-pre-wrap">
                    {section.content}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {content.skills && content.skills.length > 0 && (
          <div className="mb-20">
            <motion.h2
              className="text-3xl mb-8 tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              Skills & Expertise
            </motion.h2>
            <div className="flex flex-wrap gap-4">
              {content.skills.map((skill, index) => (
                <motion.div
                  key={index}
                  className="bg-black text-white px-6 py-3 text-lg"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.9 + index * 0.05 }}
                >
                  {skill}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <motion.div 
          className="bg-black text-white p-12 md:p-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.2 }}
        >
          <h2 className="text-3xl md:text-4xl mb-6">Let's Work Together</h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl">
            I'm always interested in hearing about new projects and opportunities.
          </p>
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-white opacity-20" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}