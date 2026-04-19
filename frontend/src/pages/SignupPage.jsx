import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Mail, Lock, User, ArrowRight, Globe } from 'lucide-react';
import { registerUser } from '../redux/slices/authSlice';

const SignupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSignup = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError(null);

    try {
      await dispatch(registerUser(formData)).unwrap();
      navigate('/login');
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950 text-slate-900 dark:text-white relative overflow-hidden transition-colors duration-300">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-1/2 h-full bg-blue-600/5 dark:bg-blue-400/5 blur-[120px] rounded-full -translate-y-1/2 -translate-x-1/2"></div>
      <div className="absolute bottom-0 right-0 w-1/3 h-2/3 bg-cyan-500/5 blur-[100px] rounded-full translate-y-1/3 translate-x-1/4"></div>

      {/* Right Side: Brand/Info */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-16 z-10 text-right items-end order-last">
        <Link to="/" className="flex items-center gap-3 group">
          <span className="text-2xl font-black tracking-tight group-hover:text-blue-600 transition-colors">BlogVerse</span>
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
            <span className="text-xl font-bold text-white uppercase">B</span>
          </div>
        </Link>

        <div className="max-w-md">
          <h1 className="text-5xl font-black mb-6 leading-tight uppercase">Start Your <span className="text-blue-600 dark:text-blue-400">Creative</span> Journey Today.</h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg font-medium tracking-wide">Join thousands of creators sharing their thoughts, stories, and expertise with the world.</p>
        </div>

        <div className="text-slate-400 text-xs font-black uppercase tracking-[2px]">
          © 2026 BlogVerse. Join the Elite.
        </div>
      </div>

      {/* Left Side: Signup Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 z-10">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-slate-900/50 backdrop-blur-3xl border border-slate-100 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-blue-500/5">
            <div className="mb-10 text-center lg:text-left">
              <h2 className="text-3xl font-black mb-2 uppercase tracking-tight">Create Account</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Join our community of brilliant minds.</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider text-center">
                {error}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSignup}>
              <div>
                <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] mb-2">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-blue-500/50 transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] mb-2">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-blue-500/50 transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] mb-2">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-blue-500/50 transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 mb-6">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 accent-blue-600" />
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">I agree to the Terms of Service and Privacy Policy</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {loading ? 'Creating...' : (
                  <>
                    Sign Up <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100 dark:border-slate-800"></div></div>
              <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[2px]"><span className="bg-white dark:bg-slate-900 px-4 text-slate-400">Or continue with</span></div>
            </div>



            <p className="mt-8 text-center text-slate-500 dark:text-slate-400 text-sm font-medium">
              Already have an account? <Link to="/login" className="text-blue-600 dark:text-blue-400 font-black hover:underline">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
