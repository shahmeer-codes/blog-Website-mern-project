import React from 'react';
import { Calendar, User, ArrowRight, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

const AllBlogs = () => {
  const { blogs, loading } = useSelector((state) => state.blog);

  if (loading) {
    return (
      <section className="py-12 px-6 max-w-7xl mx-auto flex justify-center py-20">
         <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
      </section>
    );
  }

  return (
    <section className="py-12 px-6 max-w-7xl mx-auto transition-colors">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">Discover Stories</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium tracking-wide">Handpicked articles for every interest.</p>
        </div>
        <button className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-black text-[11px] hover:text-blue-500 transition-colors uppercase tracking-[2px]">
          View All <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {blogs && blogs.map((blog) => (
          <Link 
            key={blog._id} 
            to={`/blog/${blog._id}`}
            className="group flex flex-col bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/50 hover:border-blue-500/50 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5"
          >
            {/* Image Container */}
            <div className="relative h-52 overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img 
                src={blog.image} 
                alt={blog.title} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-black/40 backdrop-blur-md border border-white/10 text-white text-[10px] font-black rounded-lg uppercase tracking-widest">
                  {blog.category}
                </span>
              </div>
            </div>

            {/* Content Container */}
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-4 text-[10px] text-slate-400 font-black uppercase tracking-widest mb-3">
                <span className="flex items-center gap-1.5"><User className="h-3 w-3 text-blue-600/50" /> {blog.author?.username || 'Admin'}</span>
                <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3 text-blue-600/50" /> {new Date(blog.createdAt).toLocaleDateString()}</span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-3 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                {blog.title}
              </h3>
              
              <p 
                className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed mb-6 line-clamp-3 font-medium"
                dangerouslySetInnerHTML={{ __html: blog.description?.replace(/<[^>]+>/g, '').substring(0, 120) + '...' }}
              ></p>
              
              <div className="mt-auto">
                <span className="text-slate-700 dark:text-slate-300 font-black text-[11px] group-hover:text-blue-600 dark:group-hover:text-white transition-colors flex items-center gap-2 group/btn uppercase tracking-widest">
                  Read More <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-1" />
                </span>
              </div>
            </div>
          </Link>
        ))}
        {(!blogs || blogs.length === 0) && (
          <div className="col-span-full text-center py-10 text-slate-500 font-medium">
            No blogs found.
          </div>
        )}
      </div>

    </section>
  );
};

export default AllBlogs;
