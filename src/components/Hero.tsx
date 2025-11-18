import { useState, useEffect } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface HeroProps {
  onNavigate: (section: string) => void;
}

const defaultContent = {
  heading: 'UI/UX DESIGNER',
  subtext: 'Creating meaningful digital experiences through thoughtful design and user-centered solutions.',
  yearsExperience: '5',
  projectsCompleted: '50',
  clients: '30',
};

export function Hero({ onNavigate }: HeroProps) {
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/content/home`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }
      );

      const data = await response.json();

      if (data.content) {
        setContent(data.content);
      }
    } catch (err) {
      console.error('Error fetching home content:', err);
    } finally {
      setLoading(false);
    }
  };

  const headingWords = content.heading.split(' ');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={48} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-8 md:px-16 lg:px-24 py-16">
      <div className="max-w-6xl w-full">
        {/* Main Content */}
        <div className="space-y-8">
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div 
              className="flex items-center gap-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="h-px w-16 bg-black" />
              <span className="text-sm tracking-widest uppercase">Portfolio</span>
            </motion.div>
            
            <h1 className="text-6xl md:text-8xl lg:text-9xl tracking-tight overflow-hidden">
              {headingWords.map((word, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 100 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.3 + index * 0.1 }}
                >
                  {word}
                </motion.div>
              ))}
            </h1>
          </motion.div>

          <motion.p 
            className="text-xl md:text-2xl max-w-2xl text-gray-600"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
          >
            {content.subtext}
          </motion.p>

          <motion.div 
            className="flex gap-4 pt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9 }}
          >
            <button
              onClick={() => onNavigate('work')}
              className="group bg-black text-white px-8 py-4 flex items-center gap-2 hover:gap-4 transition-all"
            >
              View Work
              <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
            </button>
            
            <button
              onClick={() => onNavigate('contact')}
              className="border-2 border-black px-8 py-4 hover:bg-black hover:text-white transition-colors"
            >
              Get in Touch
            </button>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div 
          className="grid grid-cols-3 gap-8 mt-24 pt-12 border-t border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
        >
          <div>
            <div className="text-4xl md:text-5xl mb-2">{content.projectsCompleted}+</div>
            <div className="text-sm text-gray-600 tracking-wide uppercase">Projects</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl mb-2">{content.yearsExperience}+</div>
            <div className="text-sm text-gray-600 tracking-wide uppercase">Years Exp</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl mb-2">{content.clients}+</div>
            <div className="text-sm text-gray-600 tracking-wide uppercase">Clients</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}