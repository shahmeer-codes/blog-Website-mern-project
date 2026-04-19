import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { fetchTrendingBlogs } from '../../redux/slices/blogSlice';
import { 
  Home, 
  BookOpen, 
  TrendingUp, 
  User, 
  Settings, 
  MessageSquare, 
  Heart, 
  Users,
  LogOut,
  ChevronRight,
  Search,
  Star,
  X
} from 'lucide-react';
import { useSidebar } from '../../context/SidebarContext';

const menuItems = [
  { icon: Home, label: 'Feed', path: '/dashboard' },
  { icon: BookOpen, label: 'My Blogs', path: '/my-blogs' },
  { icon: TrendingUp, label: 'Trending', path: '/dashboard/trending' },
  { icon: Users, label: 'Following', path: '/following' },
  { icon: MessageSquare, label: 'Notifications', path: '/notifications' },
  { icon: Heart, label: 'Starred', path: '/profile' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

const UserSidebar = () => {
  const location = useLocation();
  const { isOpen, closeSidebar } = useSidebar();
  const [showTrending, setShowTrending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { trendingBlogs } = useSelector((state) => state.blog);

  useEffect(() => {
    // Fetch trending once so the sidebar is connected to your backend.
    if (!trendingBlogs || trendingBlogs.length === 0) {
      dispatch(fetchTrendingBlogs());
    }
  }, [dispatch, trendingBlogs]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-40 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={closeSidebar}
      />

      <aside className={`fixed lg:sticky top-0 left-0 h-screen bg-slate-50 dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col z-50 transition-all duration-300 scrollbar-hide overflow-y-auto ${isOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full lg:w-0'}`}>
        <div className="w-72 flex flex-col h-full shrink-0">
          {/* Brand */}
          <div className="p-6 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <span className="text-base font-bold text-white uppercase">B</span>
              </div>
              <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                BlogVerse
              </span>
            </Link>
            <button onClick={closeSidebar} className="lg:hidden p-2 text-slate-400 hover:text-blue-600">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 space-y-0.5 mt-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link 
                  key={item.label} 
                  to={item.path}
                  onClick={() => {
                    if (item.label === 'Trending') setShowTrending(!showTrending);
                  }}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
                    isActive 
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

            {/* Trending Section */}
            {showTrending && (
              <div className="mt-4 px-1 animate-in slide-in-from-top-2 duration-300">
                <div className="mb-3 px-3">
                   <div className="relative group">
                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                     <input 
                       type="text" 
                       value={searchQuery}
                       onChange={(e) => setSearchQuery(e.target.value)}
                       placeholder="Search trending..." 
                       className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg py-1.5 pl-8 pr-3 text-[11px] focus:outline-none focus:border-blue-500/50 text-slate-900 dark:text-white"
                     />
                   </div>
                </div>
                
                <div className="space-y-4 px-2">
                   {(trendingBlogs || [])
                     .filter(b => (b.title || '').toLowerCase().includes(searchQuery.toLowerCase()))
                     .map((blog) => (
                       <div
                         key={blog._id}
                         className="flex gap-3 group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 p-1.5 rounded-xl transition-all"
                         onClick={() => navigate(`/blog/${blog._id}`)}
                       >
                          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-100 dark:border-slate-700 shadow-sm">
                             <img
                               src={blog.image}
                               alt={blog.title}
                               className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                             />
                          </div>
                          <div className="flex-1 min-w-0">
                             <h5 className="text-[11px] font-bold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-blue-600 transition-colors">{blog.title}</h5>
                             <div className="flex items-center justify-between mt-0.5">
                                <span className="text-[9px] font-medium text-slate-500">{blog.author?.username || 'Unknown'}</span>
                                <div className="flex items-center gap-1">
                                   <Star className="h-2 w-2 text-amber-500 fill-amber-500" />
                                   <span className="text-[9px] font-bold text-slate-600 dark:text-slate-400">{blog.stars?.length || 0}</span>
                                </div>
                             </div>
                          </div>
                       </div>
                     ))}
                </div>
              </div>
            )}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 mt-auto">
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 px-3.5 py-2.5 w-full rounded-xl text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 transition-all text-[13px] font-bold uppercase tracking-wider"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default UserSidebar;
