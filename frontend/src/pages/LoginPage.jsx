import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Globe, Loader2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../redux/slices/authSlice';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);
  const message = location.state?.message || '';

  // ✅ FIXED REDIRECT
  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }

    return () => {
      dispatch(clearError());
    };
  }, [isAuthenticated, user, navigate, dispatch]);

  const handleLogin = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }));
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950 text-slate-900 dark:text-white relative overflow-hidden">

      {/* Background Effects */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-600/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-1/3 h-2/3 bg-cyan-500/5 blur-[100px] rounded-full translate-y-1/3 -translate-x-1/4"></div>

      {/* LEFT SIDE */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-16 z-10">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition">
            <span className="text-xl font-bold text-white">B</span>
          </div>
          <span className="text-2xl font-black tracking-tight group-hover:text-blue-600 transition">
            BlogVerse
          </span>
        </Link>

        <div className="max-w-md">
          <h1 className="text-5xl font-black mb-6 leading-tight uppercase">
            Welcome Back to <span className="text-blue-600">Insights</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium">
            Continue your journey of exploring and sharing knowledge.
          </p>
        </div>

        <div className="text-slate-400 text-xs font-black uppercase tracking-[2px]">
          © 2026 BlogVerse
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 z-10">
        <div className="w-full max-w-md">

          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-xl border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-2xl shadow-blue-500/5">

            {/* HEADER */}
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-black uppercase">Login</h2>
              <p className="text-slate-500 text-sm">Enter your credentials</p>
            </div>

            {/* MESSAGE */}
            {message && (
              <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-600 text-xs text-center">
                {message}
              </div>
            )}

            {/* ERROR */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs text-center">
                {error}
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* EMAIL */}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:outline-none"
                />
              </div>

              {/* PASSWORD */}
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:outline-none"
                />
              </div>

              {/* BUTTON */}
              <button
                disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                  <>
                    Login <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* SOCIAL */}
            <div className="my-6 text-center text-xs text-slate-400">OR</div>



            {/* SIGNUP */}
            <div className="mt-6 text-center text-sm">
              Don’t have an account?{' '}
              <Link to="/signup" className="text-blue-600 font-bold hover:underline">
                Sign Up
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;