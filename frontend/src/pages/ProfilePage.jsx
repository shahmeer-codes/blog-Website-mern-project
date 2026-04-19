import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile } from '../redux/slices/authSlice';
import DashboardLayout from '../layouts/DashboardLayout';
import { User, Mail, Star, Users, MapPin, Grid, Heart, LayoutTemplate, ArrowRight } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { profile, myBlogs, starredBlogs, loading } = useSelector((state) => state.auth);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ message: 'Please login to access your profile.' }} />;
  }

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  if (loading || !profile) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">My Profile</h1>
        <p className="text-slate-500 font-medium">View your account details and curated content.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: User Details */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm flex flex-col items-center text-center">
            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-100 dark:border-slate-800 ring-4 ring-blue-500/10 mb-6">
              <img src={profile.profileImage} alt={profile.username} className="w-full h-full object-cover" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white capitalize mb-1">{profile.username}</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mb-6 flex items-center justify-center gap-2">
              <Mail className="h-4 w-4" /> {profile.email}
            </p>
            
            <div className="flex gap-4 w-full">
              <div className="flex-1 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-2xl font-black text-blue-600 mb-1">{profile.followers?.length || 0}</p>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Followers</p>
              </div>
              <div className="flex-1 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-2xl font-black text-blue-600 mb-1">{profile.following?.length || 0}</p>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Following</p>
              </div>
            </div>

            <Link to="/settings" className="mt-8 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all">
              Edit Profile
            </Link>
          </div>
          
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider mb-6 flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" /> Following ({profile.following?.length || 0})
            </h3>
            {profile.following?.length > 0 ? (
               <div className="flex flex-wrap gap-3">
                 {profile.following.map((u) => (
                   <div key={u._id} className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-100 dark:border-slate-700" title={u.username}>
                     <img src={u.profileImage} className="w-full h-full object-cover" alt="User" />
                   </div>
                 ))}
               </div>
            ) : (
               <p className="text-sm text-slate-500">You aren't following anyone yet.</p>
            )}
          </div>
        </div>

        {/* Right Column: Content */}
        <div className="lg:col-span-2 space-y-8">
           
           {/* Section: My Blogs */}
           <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
             <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5 text-blue-500" /> Published Blogs <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded text-xs ml-2">{myBlogs.length}</span>
              </h3>
              {/* For regular users, stay in user space instead of jumping to admin panel */}
              <Link to="/my-blogs" className="text-sm text-blue-600 font-bold hover:underline">Manage All</Link>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myBlogs?.slice(0, 4).map((blog) => (
                  <div key={blog._id} className="flex gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 items-center">
                     <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                       <img src={blog.image} className="w-full h-full object-cover" alt={blog.title} />
                     </div>
                     <div className="flex-1 min-w-0">
                       <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">{blog.title}</h4>
                       <p className="text-xs text-slate-500 mt-1 capitalize">{blog.category}</p>
                     </div>
                  </div>
                ))}
                {myBlogs?.length === 0 && (
                  <div className="col-span-2 py-8 text-center text-slate-500 font-medium text-sm">You haven't published any blogs yet.</div>
                )}
             </div>
           </div>

           {/* Section: Starred/Liked Blogs */}
           <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-base font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                 <Star className="h-5 w-5 text-amber-500" /> Starred Blogs <span className="bg-amber-100 text-amber-600 px-2 py-0.5 rounded text-xs ml-2">{starredBlogs.length}</span>
               </h3>
             </div>
             <div className="space-y-4">
                {starredBlogs?.map((blog) => (
                  <Link to={`/blog/${blog._id}`} key={blog._id} className="flex items-center gap-5 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all group">
                     <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-slate-200">
                       <img src={blog.author?.profileImage || 'https://via.placeholder.com/150'} className="w-full h-full object-cover" alt="Author" />
                     </div>
                     <div className="flex-1 min-w-0">
                       <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate group-hover:text-blue-600 transition-colors">{blog.title}</h4>
                       <p className="text-xs font-semibold text-slate-500 mt-1">By {blog.author?.username}</p>
                     </div>
                     <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
                  </Link>
                ))}
                {starredBlogs?.length === 0 && (
                  <div className="py-8 text-center text-slate-500 font-medium text-sm">No starred blogs found. Explore the feed!</div>
                )}
             </div>
           </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
