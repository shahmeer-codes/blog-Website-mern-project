import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { fetchNotificationCount } from '../redux/slices/notificationSlice';
import { Settings, LogOut, Bell, HelpCircle, ChevronDown } from 'lucide-react';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { count } = useSelector((state) => state.notifications);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchNotificationCount());
      const interval = setInterval(() => {
        dispatch(fetchNotificationCount());
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [dispatch, isAuthenticated]);

  const handleLogout = () => {
    dispatch(logout());
    setDropdownOpen(false);
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-900 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:rotate-6 transition-transform">
            <span className="text-white font-black text-xl italic">A</span>
          </div>
          <span className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Anti<span className="text-blue-600">Gravity</span></span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Home</Link>
          {isAuthenticated && (
            <Link to="/following" className="text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Following Feed</Link>
          )}
          <Link to="/about" className="text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors">About</Link>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* Notification Badge */}
              <Link
                to="/notifications"
                className="relative p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl text-slate-500 hover:text-blue-600 transition-all border border-slate-100 dark:border-slate-800"
              >
                <Bell className="h-5 w-5" />
                {count > 0 && (
                  <span className="absolute top-0 right-0 h-5 w-5 bg-rose-500 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-white dark:border-slate-950 animate-bounce">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </Link>

              {/* Profile Dropdown Toggle */}
              <div className="relative">
                <button
                  ref={buttonRef}
                  onClick={() => setDropdownOpen(prev => !prev)}
                  className="flex items-center gap-2 p-1 pr-3 bg-slate-50 dark:bg-slate-900 rounded-full border border-slate-100 dark:border-slate-800 hover:border-blue-500/50 transition-all"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-blue-100 border border-white dark:border-slate-800">
                    <img
                      src={user?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase line-clamp-1 max-w-[80px]">{user?.username}</span>
                  <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown */}
                <div className={`absolute right-0 top-full pt-2 transition-all duration-200 origin-top-right z-50 ${
                  dropdownOpen
                    ? 'opacity-100 scale-100 pointer-events-auto'
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}>
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl shadow-black/10 p-2 min-w-[220px]">
                    <div className="px-3 py-2 mb-1 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-black text-slate-800 dark:text-white truncate">{user?.username}</p>
                      <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        to="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full px-4 py-2.5 text-left text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-3"
                      >
                        <Settings className="h-4 w-4 text-blue-500" />
                        Account Settings
                      </Link>
                      <Link
                        to="/help"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full px-4 py-2.5 text-left text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-3"
                      >
                        <HelpCircle className="h-4 w-4 text-emerald-500" />
                        Help &amp; Support
                      </Link>
                    </div>
                    <div className="h-px bg-slate-100 dark:bg-slate-800 my-1 mx-2"></div>
                    <div className="py-1">
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2.5 text-left text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-colors flex items-center gap-3"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-blue-600 px-4 transition-colors">Login</Link>
              <Link to="/signup" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;