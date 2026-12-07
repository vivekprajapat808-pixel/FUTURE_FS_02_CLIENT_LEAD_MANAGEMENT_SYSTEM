import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { TrendingUp, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Spinner from '../components/common/Spinner';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, register, user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleModeToggle = () => {
    setIsRegister((prev) => !prev);
    setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isRegister) {
      if (form.password.length < 6) {
        toast.error('Password must be at least 6 characters');
        return;
      }
      if (form.password !== form.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
    }
    setLoading(true);
    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
        toast.success('Account created!');
      } else {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || (isRegister ? 'Registration failed' : 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-950 via-lavender-900 to-lavender-950 flex items-center justify-center p-4">
      {/* Background dots */}
      <div className="absolute inset-0 opacity-25" style={{ backgroundImage: 'radial-gradient(circle, #c4b5fd 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      
      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-rose-500 to-lavender-600 rounded-2xl shadow-lg shadow-rose-500/30 mb-4">
            <TrendingUp size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-lavender-50">CRM System</h1>
          <p className="text-lavender-300 mt-1.5">Client Lead Management Platform</p>
        </div>

        {/* Card */}
        <div className="bg-lavender-850/90 backdrop-blur-md border border-lavender-300/20 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-semibold text-lavender-50 mb-6">
            {isRegister ? 'Create your account' : 'Sign in to your account'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-lavender-200 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  required
                  className="w-full px-4 py-3 bg-lavender-800/80 border border-lavender-300/25 rounded-xl text-lavender-50 placeholder-lavender-300/60 focus:outline-none focus:ring-2 focus:ring-lavender-400 focus:border-transparent transition-all"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-lavender-200 mb-1.5">Email address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-3 bg-lavender-800/80 border border-lavender-300/25 rounded-xl text-lavender-50 placeholder-lavender-300/60 focus:outline-none focus:ring-2 focus:ring-lavender-400 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-lavender-200 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  minLength={isRegister ? 6 : undefined}
                  required
                  className="w-full px-4 py-3 bg-lavender-800/80 border border-lavender-300/25 rounded-xl text-lavender-50 placeholder-lavender-300/60 focus:outline-none focus:ring-2 focus:ring-lavender-400 focus:border-transparent pr-12 transition-all"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-lavender-300 hover:text-white transition-colors">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {isRegister && (
                <p className="text-xs text-lavender-300/80 mt-1">Must be at least 6 characters.</p>
              )}
            </div>
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-lavender-200 mb-1.5">Confirm Password</label>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="••••••••"
                  minLength={6}
                  required
                  className="w-full px-4 py-3 bg-lavender-800/80 border border-lavender-300/25 rounded-xl text-lavender-50 placeholder-lavender-300/60 focus:outline-none focus:ring-2 focus:ring-lavender-400 focus:border-transparent transition-all"
                />
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-lavender-600 to-rose-600 hover:from-lavender-500 hover:to-rose-500 disabled:opacity-60 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-rose-500/25 mt-2">
              {loading ? <><Spinner size="sm" /><span>{isRegister ? 'Creating account...' : 'Signing in...'}</span></> : (isRegister ? 'Create Account' : 'Sign In')}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={handleModeToggle}
              className="text-sm text-lavender-300 hover:text-lavender-100 transition-colors"
            >
              {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
            </button>
          </div>
        </div>
        <p className="text-center text-lavender-400/70 text-xs mt-6">© 2026 CRM System.</p>
      </div>
    </div>
  );
}
