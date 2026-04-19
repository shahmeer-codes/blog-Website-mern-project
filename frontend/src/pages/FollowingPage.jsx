import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFollowingFeed } from '../redux/slices/blogSlice';
import DashboardLayout from '../layouts/DashboardLayout';
import { Link, Navigate } from 'react-router-dom';
import { Clock, User } from 'lucide-react';

const FollowingPage = () => {
  const dispatch = useDispatch();
  const { followingBlogs, loading } = useSelector((state) => state.blog);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchFollowingFeed());
  }, [dispatch]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ message: 'Please login to access following feed.' }} />;
  }

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">Following Feed</h1>
        <p className="text-slate-500 font-medium">Blogs strictly from authors you are following.</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-[50vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : followingBlogs && followingBlogs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {followingBlogs.map((blog) => (
            <Link 
              key={blog._id} 
              to={`/blog/${blog._id}`}
              className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-blue-500/50 rounded-2xl p-5 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 flex flex-col h-full"
            >
              <div className="flex-1">
                <span className="inline-block px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest mb-3">
                  {blog.category}
                </span>
                
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-3 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                  {blog.title}
                </h3>
                
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 mb-5" dangerouslySetInnerHTML={{ __html: blog.description?.replace(/<[^>]+>/g, '').substring(0, 100) + '...' }}></p>
              </div>
              
              <div className="flex items-center justify-between mt-auto pt-5 border-t border-slate-50 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm">
                    <img src={blog.author?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{blog.author?.username || "Anonymous"}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 text-[10px] font-medium tracking-wide">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" /></span>
                  <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800">
           <User className="h-10 w-10 text-slate-300 mx-auto mb-4" />
           <h3 className="text-lg font-black text-slate-700 dark:text-slate-300 mb-2">No blogs found</h3>
           <p className="text-sm text-slate-500">You either aren't following anyone yet, or they haven't posted any blogs.</p>
           <Link to="/" className="inline-block mt-4 px-6 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-white text-sm font-bold rounded-xl transition-all hover:bg-slate-300">Explore Feed</Link>
        </div>
      )}
    </DashboardLayout>
  );
};

export default FollowingPage;
