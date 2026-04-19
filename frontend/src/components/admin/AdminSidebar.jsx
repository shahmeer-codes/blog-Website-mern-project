import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import {
  BarChart2,
  FileText,
  MessageSquare,
  LogOut,
  ChevronRight,
  Users,
  Plus
} from 'lucide-react';

const adminMenuItems = [
  { icon: BarChart2, label: 'Overview', path: '/admin' },
  { icon: Users, label: 'System Users', path: '/admin/users' },
  { icon: FileText, label: 'Manage Blogs', path: '/admin/blogs' },
  { icon: MessageSquare, label: 'Manage Comments', path: '/admin/comments' },
  { icon: Plus, label: 'New Blog', path: '/admin/blogs/new' },
];

const AdminSidebar = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <aside className="w-72 h-screen bg-slate-50 dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col sticky top-0 overflow-y-auto transition-colors duration-300 scrollbar-hide">
      {/* Brand */}
      <div className="p-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <span className="text-base font-bold text-white uppercase">B</span>
          </div>
          <span className="text-lg font-black tracking-tight text-slate-800 dark:text-white">
            AdminPanel
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 mt-2">
        {adminMenuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.label}
              to={item.path}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${isActive
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-white'
                }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-blue-500'}`} />
                <span className={`text-[13px] font-bold ${isActive ? 'text-white' : 'text-slate-600 dark:text-slate-400'}`}>{item.label}</span>
              </div>
              {isActive && <ChevronRight className="h-3.5 w-3.5 text-white/70" />}
            </Link>
          );
        })}
      </nav>

      {/* Admin Info */}
      <div className="p-4">
        <div className="bg-blue-50 dark:bg-slate-950 rounded-xl p-4 border border-blue-100 dark:border-slate-800 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></div>
            <span className="text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-[2px]">{user?.role === 'admin' ? 'Super Admin' : 'Admin'}</span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium leading-relaxed">Logged in as <span className="font-bold text-slate-700 dark:text-slate-300">{user?.username || 'User'}</span>.</p>
        </div>
      </div>

      {/* Logout */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3.5 py-2.5 w-full rounded-xl text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 transition-all text-[13px] font-bold uppercase tracking-wider"
        >
          <LogOut className="h-4 w-4" />
          <span>Exit Admin</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
