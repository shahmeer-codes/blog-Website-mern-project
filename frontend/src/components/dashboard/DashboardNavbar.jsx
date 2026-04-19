import React, { useState } from 'react';
import { Search, Bell, Menu, ChevronDown, LogOut, X, Settings, User, HelpCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ThemeToggle from '../common/ThemeToggle';
import { useSidebar } from '../../context/SidebarContext';
import { logout } from '../../redux/slices/authSlice';

const DashboardNavbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isOpen, toggleSidebar } = useSidebar();
  const { user } = useSelector((state) => state.auth);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleExit = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Handle search logic here
    console.log('Searching for:', searchQuery);
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-800/60 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 transition-all duration-300 shadow-sm">
      <div className="flex items-center gap-4">
        

        {/* Logo */}
        <Link
          to="/"
          className={`flex items-center gap-2.5 group transition-all duration-300 ${isOpen ? 'md:opacity-0 md:invisible md:w-0' : 'opacity-100 visible w-auto'}`}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 group-hover:scale-105 transition-all duration-300">
            <span className="text-base font-bold text-white">B</span>
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent hidden sm:block">
            BlogVerse
          </span>
        </Link>
      </div>
      {/* Mobile Search Button */}
      <div className="flex-1 md:hidden">
        <button
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
        >
          <Search className="h-5 w-5 text-slate-600 dark:text-slate-400" />
        </button>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Theme Toggle */}
        <ThemeToggle />


        {/* Divider */}
        <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block"></div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 p-1.5 pl-2 pr-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200 border border-slate-200 dark:border-slate-700 hover:shadow-md"
          >
            <div className="relative">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-blue-100 border-2 border-white dark:border-slate-800 shadow-md">
                <img
                  src={user?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"}
                  alt={user?.username || "Avatar"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-slate-800"></div>
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 hidden sm:block">
              {user?.username || 'User'}
            </span>
            <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown Menu */}
          {isProfileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsProfileOpen(false)}
              ></div>
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-3 border-b border-slate-200 dark:border-slate-700">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {user?.fullName || user?.username}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {user?.email || 'user@example.com'}
                  </p>
                </div>
                <div className="py-2">
                  <Link to="/settings" className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center gap-3">
                    <Settings className="h-4 w-4" />
                    Account Settings
                  </Link>
                  <Link to="/help" className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center gap-3">
                    <HelpCircle className="h-4 w-4" />
                    Help & Support
                  </Link>
                </div>
                <div className="border-t border-slate-200 dark:border-slate-700 py-2">
                  <button
                    onClick={handleExit}
                    className="w-full px-4 py-2 text-left text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors flex items-center gap-3"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Exit Button - Mobile */}
        <button
          onClick={handleExit}
          className="sm:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all duration-200"
          aria-label="Exit"
        >
          <LogOut className="h-5 w-5 text-slate-600 dark:text-slate-400" />
        </button>
      </div>

      {/* Mobile Search Overlay */}
      {isSearchOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsSearchOpen(false)}
          ></div>
          <div className="absolute top-16 left-0 right-0 bg-white dark:bg-slate-900 p-4 shadow-lg z-50 md:hidden animate-in slide-in-from-top duration-200">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-11 pr-12 focus:outline-none focus:border-blue-400 text-sm"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-12 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
                >
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </form>
          </div>
        </>
      )}
    </header>
  );
};

export default DashboardNavbar;