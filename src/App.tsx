import { useState } from 'react';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [accessToken, setAccessToken] = useState('');
  const [userName, setUserName] = useState('');

  const handleLoginSuccess = (token: string, name: string) => {
    setAccessToken(token);
    setUserName(name);
    setIsAdmin(true);
  };

  const handleLogout = () => {
    setAccessToken('');
    setUserName('');
    setIsAdmin(false);
    setActiveSection('home');
  };

  // Admin mode - show control center
  if (isAdmin) {
    return <AdminDashboard accessToken={accessToken} userName={userName} onLogout={handleLogout} />;
  }

  // Check if user is trying to access admin panel
  if (activeSection === 'admin') {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex min-h-screen bg-white">
      <Navigation activeSection={activeSection} onNavigate={setActiveSection} />
      
      <main className="flex-1 ml-0 md:ml-20">
        {activeSection === 'home' && <Hero onNavigate={setActiveSection} />}
        {activeSection === 'work' && <Projects />}
        {activeSection === 'about' && <About />}
        {activeSection === 'contact' && <Contact />}
      </main>
    </div>
  );
}