import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BookOpen, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { login } from '../api/auth';
import { useAuthStore } from '../store/authStore';

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setServerError('');
    setIsLoading(true);
    try {
      const result = await login(data.email, data.password);
      setAuth(result.user, result.token);
      navigate('/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setServerError(
        error.response?.data?.message ?? 'Invalid email or password. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const [demoLoading, setDemoLoading] = useState<'admin'|'learner'|null>(null);

  const handleDemoLogin = async (role: 'admin' | 'learner') => {
    setServerError('');
    setDemoLoading(role);
    try {
      const creds = role === 'admin'
        ? { email: 'admin@lms.local',    password: 'Admin123!'   }
        : { email: 'learner@demo.com',   password: 'Learner123!' };
      const result = await login(creds.email, creds.password);
      setAuth(result.user, result.token);
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    } catch {
      setServerError('Demo login failed — please try again.');
    } finally {
      setDemoLoading(null);
    }
  };

  const handleGoogleLogin = () => {
    alert('Google OAuth requires configuration. Please contact your administrator.');
  };

  const handleMicrosoftLogin = () => {
    alert('Microsoft OAuth requires configuration. Please contact your administrator.');
  };

  return (
    <div className="min-h-screen bg-[#0a0a18] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[200px] bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mb-4 shadow-lg shadow-blue-500/25">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">LMS</h1>
          <p className="text-gray-400 mt-1 text-sm">Learning Management System</p>
        </div>

        {/* Card */}
        <div className="bg-[#1a1a2e]/80 backdrop-blur-sm border border-[#2a2a4a] rounded-2xl p-8 shadow-2xl shadow-black/40">
          <h2 className="text-xl font-semibold text-white mb-6">Sign in to your account</h2>

          {/* Error */}
          {serverError && (
            <div className="flex items-start gap-2 bg-red-900/30 border border-red-700 rounded-lg p-3 mb-5">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
              <p className="text-red-300 text-sm">{serverError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Email address
              </label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                className="w-full bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="you@company.com"
              />
              {errors.email && (
                <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-300">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Forgot your password?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="w-full bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg px-3.5 py-2.5 pr-10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-all shadow-lg shadow-blue-600/25"
            >
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Demo access — two roles */}
          <div className="mt-4 space-y-2">
            <p className="text-center text-xs text-gray-500 uppercase tracking-widest font-semibold">
              — Try a demo —
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleDemoLogin('learner')}
                disabled={!!demoLoading}
                className="flex items-center justify-center gap-2 border border-emerald-700/50 hover:border-emerald-500 hover:bg-emerald-500/8 text-emerald-400 hover:text-emerald-300 text-sm font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50"
              >
                {demoLoading === 'learner' ? '…' : '🎓'} Learner Demo
              </button>
              <button
                onClick={() => handleDemoLogin('admin')}
                disabled={!!demoLoading}
                className="flex items-center justify-center gap-2 border border-violet-700/50 hover:border-violet-500 hover:bg-violet-500/8 text-violet-400 hover:text-violet-300 text-sm font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50"
              >
                {demoLoading === 'admin' ? '…' : '⚙️'} Admin Demo
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#2a2a4a]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[#1a1a2e] px-3 text-gray-500">Or continue with</span>
            </div>
          </div>

          {/* OAuth buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleGoogleLogin}
              className="flex items-center justify-center gap-2 bg-[#0f0f1a] hover:bg-[#1f1f35] border border-[#2a2a4a] rounded-lg px-4 py-2.5 text-gray-300 text-sm transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Google
            </button>

            <button
              onClick={handleMicrosoftLogin}
              className="flex items-center justify-center gap-2 bg-[#0f0f1a] hover:bg-[#1f1f35] border border-[#2a2a4a] rounded-lg px-4 py-2.5 text-gray-300 text-sm transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 23 23" fill="none">
                <rect x="1" y="1" width="10" height="10" fill="#f25022" />
                <rect x="12" y="1" width="10" height="10" fill="#7fba00" />
                <rect x="1" y="12" width="10" height="10" fill="#00a4ef" />
                <rect x="12" y="12" width="10" height="10" fill="#ffb900" />
              </svg>
              Microsoft
            </button>
          </div>

          <p className="text-center text-xs text-gray-500 mt-5">
            OAuth buttons require backend configuration.
          </p>
        </div>
      </div>
    </div>
  );
}
