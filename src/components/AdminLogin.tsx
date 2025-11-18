import { useState } from 'react';
import { Lock } from 'lucide-react';
import { motion } from 'motion/react';

interface AdminLoginProps {
  onLoginSuccess: (accessToken: string, userName: string) => void;
}

const ADMIN_PIN = '7043';

export function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (pin === ADMIN_PIN) {
      // Generate a simple session token
      const sessionToken = `session_${Date.now()}`;
      onLoginSuccess(sessionToken, 'Admin');
    } else {
      setError('Incorrect PIN code');
      setPin('');
    }
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
    if (value.length <= 4) {
      setPin(value);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-white">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="border-2 border-black p-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Lock size={32} />
              <h1 className="text-4xl">Control Center</h1>
            </div>
            <p className="text-gray-600">
              Enter your PIN code to access the admin panel
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm mb-2 uppercase tracking-wide">PIN Code</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="password"
                  value={pin}
                  onChange={handlePinChange}
                  className="w-full border-2 border-black px-12 py-3 focus:outline-none focus:ring-2 focus:ring-black text-center text-2xl tracking-widest"
                  placeholder="••••"
                  maxLength={4}
                  autoFocus
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-600 px-4 py-3 text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={pin.length !== 4}
              className="w-full bg-black text-white py-4 hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed uppercase tracking-wide"
            >
              Access Control Center
            </button>
          </form>
        </div>

        <div className="mt-6 p-4 bg-gray-100 border border-gray-300 text-sm text-gray-600">
          <p className="mb-2">🔒 <strong>Secure Access:</strong></p>
          <p>This control center is protected by PIN code authentication.</p>
        </div>
      </motion.div>
    </div>
  );
}