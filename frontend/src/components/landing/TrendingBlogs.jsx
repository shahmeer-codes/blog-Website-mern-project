import React from 'react';
import { TrendingUp, Clock, User, Loader2, Star } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const TrendingBlogs = () => {
  const { trendingBlogs, loading } = useSelector((state) => state.blog);

  if (loading) {
     return (
        <section className="py-12 px-6 max-w-7xl mx-auto flex justify-center">
           <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
        </section>
     );
  }

  if (trendingBlogs.length === 0) return null;

  return (
    <section className="py-12 px-6 max-w-7xl mx-auto transition-colors">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
          <TrendingUp className="h-5 w-5" />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Top 5 Trending</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trendingBlogs.map((blog, idx) => (
          <Link 
            key={blog._id} 
            to={`/blog/${blog._id}`}
            className="group relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-blue-500/50 rounded-2xl p-5 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 block"
          >
            <div className="absolute top-5 right-5 text-3xl font-black text-slate-50 dark:text-slate-950 group-hover:text-blue-500/10 dark:group-hover:text-blue-500/20 transition-colors">
              0{idx + 1}
            </div>
            
            <span className="inline-block px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest mb-3">
              {blog.category}
            </span>
            
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-3 group-hover:text-blue-600 transition-colors line-clamp-2 pr-8 leading-snug">
              {blog.title}
            </h3>
            
            <div className="flex items-center justify-between mt-5 pt-5 border-t border-slate-50 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-sm">
                  <img src={blog.author?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-full h-full object-cover" />
                </div>
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                   {blog.author?.username || 'Admin'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-[10px] font-medium tracking-wide">
                <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {blog.rating_avg ? blog.rating_avg.toFixed(1) : '—'}{blog.rating_count ? ` (${blog.rating_count})` : ''}</span>
                <span>•</span>
                <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};


export default TrendingBlogs;
