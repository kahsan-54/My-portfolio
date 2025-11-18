import { Home, Briefcase, User, Mail, Menu, X, Lock } from 'lucide-react';
import { useState } from 'react';

interface NavigationProps {
  activeSection: string;
  onNavigate: (section: string) => void;
}

export function Navigation({ activeSection, onNavigate }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'work', icon: Briefcase, label: 'Work' },
    { id: 'about', icon: User, label: 'About' },
    { id: 'contact', icon: Mail, label: 'Contact' },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-6 left-6 z-50 p-2 bg-black text-white"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Navigation */}
      <nav
        className={`fixed left-0 top-0 h-full bg-black text-white w-20 flex flex-col items-center py-8 z-40 transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="mb-12">
          <div className="w-10 h-10 bg-white flex items-center justify-center">
            <span className="text-black">P</span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 flex flex-col gap-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsOpen(false);
                }}
                className={`group relative flex flex-col items-center gap-1 transition-colors ${
                  activeSection === item.id ? 'text-white' : 'text-gray-500 hover:text-white'
                }`}
                aria-label={item.label}
              >
                <Icon size={24} />
                <span className="text-xs">{item.label}</span>
                {activeSection === item.id && (
                  <div className="absolute -right-5 w-1 h-8 bg-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* Admin Link */}
        <button
          onClick={() => {
            onNavigate('admin');
            setIsOpen(false);
          }}
          className="mb-4 text-gray-600 hover:text-white transition-colors"
          aria-label="Admin"
          title="Admin Login"
        >
          <Lock size={20} />
        </button>

        {/* Year */}
        <div className="text-xs text-gray-500 rotate-180" style={{ writingMode: 'vertical-rl' }}>
          2025
        </div>
      </nav>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}