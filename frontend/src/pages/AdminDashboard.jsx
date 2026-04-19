import React, { useEffect, useMemo } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Link } from 'react-router-dom';
import { fetchAdminDashboard } from '../redux/slices/adminSlice';
import {
  FileText, Users, Star, MessageCircle, TrendingUp, Grid,
  ArrowUpRight, ArrowDownRight, Eye, Edit2, Trash2, Loader2, ArrowRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { dashboard, loading } = useSelector((state) => state.admin);
  const canAccess = isAuthenticated && user?.role === 'admin';

  useEffect(() => {
    if (canAccess) {
      dispatch(fetchAdminDashboard());
    }
  }, [dispatch, canAccess]);

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ message: 'Login required.' }} />;
  if (!canAccess) return <Navigate to="/login" replace state={{ message: 'Admin access only.' }} />;

  if (loading || !dashboard) {
     return (
        <AdminLayout>
           <div className="flex justify-center items-center min-h-[50vh]">
              <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
           </div>
        </AdminLayout>
     );
  }

  const { 
    recentblogs = [], 
    total_blogs = 0, 
    total_comments = 0, 
    not_publish_blogs = 0,
    total_users = 0,
    total_categories = 0,
    trending = [],
    highest_rated = [],
    chartData = []
  } = dashboard;

  const stats = [
    { label: 'Total Users', value: total_users, icon: Users, color: 'blue' },
    { label: 'Published Blogs', value: total_blogs - not_publish_blogs, icon: FileText, color: 'emerald' },
    { label: 'Draft Blogs', value: not_publish_blogs, icon: Eye, color: 'amber' },
    { label: 'Categories', value: total_categories, icon: Grid, color: 'purple' },
    { label: 'Total Comments', value: total_comments, icon: MessageCircle, color: 'rose' },
    { label: 'Avg Rating (Top 5)', value: highest_rated.length ? (highest_rated.reduce((acc, curr) => acc + (curr.rating_avg || 0), 0) / highest_rated.length).toFixed(1) : 0, icon: Star, color: 'amber' },
  ];

  const pieData = [
      { name: 'Published', value: total_blogs - not_publish_blogs, color: '#10b981' },
      { name: 'Draft', value: not_publish_blogs, color: '#f59e0b' }
  ];

  return (
    <AdminLayout>
      <div className="mb-10">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Analytics Overview</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Monitor your platform's growth and engagement.</p>
      </div>

      {/* Top Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-10">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 group hover:border-blue-500/50 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 flex flex-col justify-between h-32">
            <div className="flex justify-between items-start">
              <div className={`p-2.5 bg-${stat.color}-500/10 rounded-xl group-hover:scale-110 transition-transform`}>
                <stat.icon className={`h-4 w-4 text-${stat.color}-600 dark:text-${stat.color}-400`} />
              </div>
            </div>
            <div>
              <p className="text-slate-400 dark:text-slate-500 text-[9px] font-black uppercase tracking-[1px] mb-0.5">{stat.label}</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm min-w-0">
           <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider mb-6">Traffic & Interactions</h3>
           <div className="h-64 w-full relative">
              <ResponsiveContainer width="100%" height="100%" minHeight={250}>
                 <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', backgroundColor: '#0f172a', color: '#fff' }} />
                    <Bar dataKey="views" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                    <Bar dataKey="interactions" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={20} />
                 </BarChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col items-center">
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider mb-6 w-full text-left">Publish State</h3>
            <div className="h-48 w-full relative">
                <ResponsiveContainer width="100%" height="100%" minHeight={180}>
                   <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                         {pieData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.color} />
                         ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#0f172a', color: '#fff' }} />
                   </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="flex gap-6 mt-4">
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span><span className="text-xs font-bold text-slate-400">Published</span></div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500"></span><span className="text-xs font-bold text-slate-400">Draft</span></div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
         {/* Trending Blogs */}
         <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-500" /> Trending Blogs</h3>
             </div>
             <div className="space-y-4">
                 {trending.map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors">
                        <div className="flex items-center gap-4">
                           <span className="text-lg font-black text-slate-300 dark:text-slate-700">0{idx + 1}</span>
                           <div>
                              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{t.title}</p>
                              <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider mt-0.5">{t.category}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-md text-amber-600">
                           <Star className="h-3 w-3 fill-amber-500" />
                           <span className="text-xs font-bold">{t.starsCount || 0}</span>
                        </div>
                    </div>
                 ))}
                 {trending.length === 0 && <p className="text-sm text-slate-500 font-medium">No trending data.</p>}
             </div>
         </div>

         {/* Highest Rated */}
         <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2"><Star className="h-4 w-4 text-amber-500 fill-amber-500" /> Highest Rated</h3>
             </div>
             <div className="space-y-4">
                 {highest_rated.map((h, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm shrink-0">
                               <img src={h.image} className="w-full h-full object-cover" />
                           </div>
                           <div>
                              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{h.title}</p>
                              <div className="flex items-center gap-2 mt-1">
                                 <img src={h.author?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-3 h-3 rounded-full" />
                                 <span className="text-[10px] font-bold text-slate-500">{h.author?.username}</span>
                              </div>
                           </div>
                        </div>
                        <div className="text-right shrink-0">
                            <span className="block text-sm font-black text-slate-800 dark:text-white">{h.rating_avg ? h.rating_avg.toFixed(1) : '–'}</span>
                            <span className="block text-[8px] uppercase tracking-widest text-slate-400">{h.rating_count} votes</span>
                        </div>
                    </div>
                 ))}
                 {highest_rated.length === 0 && <p className="text-sm text-slate-500 font-medium">No ratings available.</p>}
             </div>
         </div>
      </div>

    </AdminLayout>
  );
};

export default AdminDashboard;
