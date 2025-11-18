import { Mail, Send, Loader2, ExternalLink } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const defaultContent = {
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
};

export function Contact() {
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-8f021d59/content/contact`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }
      );

      const data = await response.json();

      if (data.content) {
        setContent(data.content);
      }
    } catch (err) {
      console.error('Error fetching contact content:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log('Form submitted:', formData);
    alert('Thank you for your message! I\'ll get back to you soon.');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={48} className="animate-spin" />
      </div>
    );
  }

  const headingWords = content.heading.split(' ');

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
            <span className="text-sm tracking-widest uppercase">Get In Touch</span>
          </motion.div>
          <motion.h1 
            className="text-5xl md:text-7xl tracking-tight mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {headingWords.map((word, index) => (
              <span key={index}>
                {word}
                {index < headingWords.length - 1 && <br />}
              </span>
            ))}
          </motion.h1>
          <motion.p 
            className="text-xl md:text-2xl text-gray-600 max-w-3xl leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {content.subtext}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h2 className="text-3xl mb-8 tracking-tight">Send a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm mb-2 tracking-wide uppercase text-gray-600">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 focus:border-black focus:outline-none transition-colors"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm mb-2 tracking-wide uppercase text-gray-600">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 focus:border-black focus:outline-none transition-colors"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm mb-2 tracking-wide uppercase text-gray-600">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 focus:border-black focus:outline-none transition-colors"
                  placeholder="Project inquiry"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm mb-2 tracking-wide uppercase text-gray-600">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 border-2 border-gray-200 focus:border-black focus:outline-none transition-colors resize-none"
                  placeholder="Tell me about your project..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-black text-white px-8 py-4 flex items-center justify-center gap-2 hover:bg-gray-900 transition-colors group"
              >
                Send Message
                <Send size={20} className="transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <h2 className="text-3xl mb-8 tracking-tight">Connect With Me</h2>
            
            {/* Direct Contact */}
            <div className="space-y-4 mb-12">
              {content.email && (
                <motion.a
                  href={`mailto:${content.email}`}
                  className="flex items-center gap-4 p-4 border border-gray-200 hover:border-black hover:bg-black hover:text-white transition-all group"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 }}
                >
                  <Mail size={24} />
                  <div className="flex-1">
                    <div className="text-sm text-gray-500 group-hover:text-gray-300 mb-1">
                      Email
                    </div>
                    <div>{content.email}</div>
                  </div>
                </motion.a>
              )}

              {/* Social Links */}
              {content.socialLinks && content.socialLinks.length > 0 && (
                <div className="space-y-4">
                  {content.socialLinks.map((link, index) => (
                    <motion.a
                      key={index}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-4 p-4 border border-gray-200 hover:border-black hover:bg-black hover:text-white transition-all group"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                    >
                      <ExternalLink size={24} />
                      <div className="flex-1">
                        <div className="text-sm text-gray-500 group-hover:text-gray-300 mb-1">
                          {link.platform}
                        </div>
                        <div className="text-sm break-all">{link.url}</div>
                      </div>
                    </motion.a>
                  ))}
                </div>
              )}
            </div>

            {/* Additional Info */}
            <div className="space-y-6">
              {content.phone && (
                <motion.div 
                  className="bg-gray-50 p-6 border-l-4 border-black"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 1.0 }}
                >
                  <h3 className="text-sm uppercase tracking-wide text-gray-600 mb-2">Phone</h3>
                  <p className="text-lg">{content.phone}</p>
                </motion.div>
              )}

              {content.location && (
                <motion.div 
                  className="bg-black text-white p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 1.1 }}
                >
                  <h3 className="text-sm uppercase tracking-wide text-gray-400 mb-2">Location</h3>
                  <p className="text-lg">{content.location}</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}