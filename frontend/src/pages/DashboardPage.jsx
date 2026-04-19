import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { Sparkles, TrendingUp, Search, ArrowRight, Zap, Target, Star, Clock, User, Loader2 } from 'lucide-react';
import { fetchBlogs, fetchTrendingBlogs } from '../redux/slices/blogSlice';
import { highlightMatch } from '../utils/highlight';

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { blogs, trendingBlogs, loading } = useSelector((state) => state.blog);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    dispatch(fetchBlogs());
    dispatch(fetchTrendingBlogs());
  }, [dispatch]);

  const categories = useMemo(() => {
    if (!blogs) return [];
    return [...new Set(blogs.map(b => b.category))].slice(0, 3);
  }, [blogs]);

  const estimateReadingTimeMinutes = (htmlText) => {
    // Basic reading-time estimate: ~200 words/min.
    const text = (htmlText || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = text ? text.split(' ').length : 0;
    return Math.max(1, Math.round(words / 200));
  };

  const filteredBlogs = useMemo(() => {
    if (!blogs) return [];
    let filtered = blogs;
    if (searchQuery) {
      filtered = filtered.filter(b =>
        (b.title && b.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.description && b.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.author?.username && b.author.username.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    if (selectedCategory && selectedCategory !== 'All') {
      filtered = filtered.filter(b => b.category === selectedCategory);
    }
    return filtered;
  }, [blogs, searchQuery, selectedCategory]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ message: 'Please login to access your dashboard.' }} />;
  }

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  if (loading && (!blogs || blogs.length === 0)) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Main Feed</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Curated stories for your professional growth.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0">
          <div className="relative group flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors duration-200" />
            <input
              type="text"
              placeholder="Search blogs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-11 pr-4 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-4 pr-8 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 text-sm appearance-none cursor-pointer text-slate-900 dark:text-white"
          >
            <option value="All">All Categories</option>
            {categories.map((cat, idx) => (
              <option key={idx} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* For You Section (Dense Grid) - 4 per row */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-black flex items-center gap-2 text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">
            <Sparkles className="h-4 w-4 text-blue-600" />
            For You
          </h2>
          <span className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest">Showing Top {Math.min(16, filteredBlogs?.length || 0)}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredBlogs && filteredBlogs.slice(0, 16).map((blog) => (
            <Link key={blog._id} to={`/blog/${blog._id}`} className="group bg-white dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/50 hover:border-blue-500/30 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 flex flex-col">
              <div className="relative h-32 overflow-hidden bg-slate-100 dark:bg-slate-950/50">
                <img src={blog.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={blog.title} />
                <div className="absolute top-2 right-2">
                  <div className="flex items-center gap-1 px-1.5 py-0.5 bg-black/40 backdrop-blur-md rounded-md border border-white/10">
                    <Star className="h-2 w-2 text-amber-400 fill-amber-400" />
                    <span className="text-[9px] font-black text-white">{blog.rating_avg ? blog.rating_avg.toFixed(1) : '—'}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-blue-500/10 text-blue-700 dark:text-blue-400 text-[8px] font-black uppercase tracking-[1px] rounded line-clamp-1">
                    {highlightMatch(blog.category, searchQuery)}
                  </span>
                  <span className="text-slate-400 text-[9px] font-bold uppercase tracking-tight">{new Date(blog.createdAt).toLocaleDateString()}</span>
                </div>
                <h3 className="text-[13px] font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                  {highlightMatch(blog.title, searchQuery)}
                </h3>
                <div className="mt-auto flex items-center justify-between pt-2 border-t border-slate-50 dark:border-slate-800/50">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-inner">
                      <img src={blog.author?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 truncate max-w-[60px]">{highlightMatch(blog.author?.username || 'Unknown', searchQuery)}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 font-medium flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5" /> {estimateReadingTimeMinutes(blog.description)} min
                  </span>
                </div>
              </div>
            </Link>
          ))}
          {(!filteredBlogs || filteredBlogs.length === 0) && (
            <div className="col-span-full py-10 text-center text-slate-500 text-sm font-medium">No blogs found.</div>
          )}
        </div>
      </section>

      {/* Category Spotlight */}
      {categories.length > 0 && (
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-sm font-black flex items-center gap-2 text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">
              <Target className="h-4 w-4 text-blue-600" />
              Category Spotlight
            </h2>
            <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Explore More</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat, idx) => (
              <div key={idx} className="bg-slate-50 dark:bg-slate-900/80 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 hover:border-blue-500/20 transition-all group">
                <div className="flex items-center justify-between mb-6">
                  <span className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/20">
                    <Zap className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{cat}</span>
                </div>
                <h4 className="text-base font-black text-slate-800 dark:text-white mb-4 uppercase tracking-tight">Essential {cat}</h4>
                <div className="space-y-4">
                  {blogs.filter(b => b.category === cat).slice(0, 3).map(b => (
                    <Link key={b._id} to={`/blog/${b._id}`} className="flex items-center gap-3 cursor-pointer group/item">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-600/30 group-hover/item:bg-blue-600 transition-colors shrink-0"></div>
                      <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 group-hover/item:text-blue-600 transition-colors line-clamp-1 truncate">{b.title}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommended Section (Trending Blogs) */}
      <section className="mb-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-amber-500/10 rounded-lg text-amber-600">
            <Star className="h-5 w-5 fill-amber-500" />
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Recommended For You</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trendingBlogs && trendingBlogs.slice(0, 4).map(blog => (
            <Link key={blog._id} to={`/blog/${blog._id}`} className="flex flex-col sm:flex-row bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl gap-6 group hover:border-blue-500/30 transition-all">
              <div className="w-full sm:w-48 h-32 rounded-2xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 shadow-md">
                <img src={blog.image} alt={blog.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="flex-1 py-1 flex flex-col">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{blog.category}</span>
                </div>
                <h3 className="text-[15px] font-bold text-slate-800 dark:text-white mb-3 group-hover:text-blue-600 transition-colors leading-tight line-clamp-2">{blog.title}</h3>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200">
                      <img src={blog.author?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 truncate max-w-[80px]">{blog.author?.username || 'Unknown'}</span>
                  </div>
                  <span className="text-blue-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Read <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
          {(!trendingBlogs || trendingBlogs.length === 0) && (
            <div className="col-span-full py-10 text-center text-slate-500 text-sm font-medium">No trending blogs available.</div>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
};

export default DashboardPage;
