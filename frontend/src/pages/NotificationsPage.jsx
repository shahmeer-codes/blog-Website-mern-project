import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearNotifications, fetchNotificationCount } from '../redux/slices/notificationSlice';
import DashboardLayout from '../layouts/DashboardLayout';
import { Bell, MessageSquare, Star, UserPlus, Trash2, ArrowRight } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { details, count } = useSelector((state) => state.notifications);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchNotificationCount());
  }, [dispatch]);

  const handleClear = () => {
    dispatch(clearNotifications());
  };

  const notificationItems = [
    { 
      id: 'comments',
      icon: MessageSquare, 
      label: 'New Comments', 
      count: details.newComments, 
      color: 'blue',
      description: 'New replies or comments on your published blogs.',
      link: '/admin/comments'
    },
    { 
      id: 'stars',
      icon: Star, 
      label: 'New Stars', 
      count: details.newStars, 
      color: 'amber',
      description: 'Authors and readers who starred your amazing content.',
      link: '/profile'
    },
    { 
      id: 'followers',
      icon: UserPlus, 
      label: 'New Followers', 
      count: details.newFollowers, 
      color: 'emerald',
      description: 'People who recently started following your profile.',
      link: '/profile'
    },
  ];

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ message: 'Please login to access notifications.' }} />;
  }

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Notifications</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Keep track of your community interactions.</p>
        </div>
        {count > 0 && (
          <button 
            onClick={handleClear}
            className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-900/30 text-slate-600 dark:text-slate-400 hover:text-rose-600 transition-all rounded-xl text-[11px] font-black uppercase tracking-widest"
          >
            <Trash2 className="h-4 w-4" /> Clear All
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {notificationItems.map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 relative overflow-hidden group hover:border-blue-500/50 transition-all duration-300">
             <div className={`absolute -right-4 -top-4 w-24 h-24 bg-${item.color}-500/5 rounded-full blur-2xl group-hover:bg-${item.color}-500/10 transition-all`}></div>
             
             <div className={`w-12 h-12 bg-${item.color}-500/10 rounded-2xl flex items-center justify-center text-${item.color}-600 mb-6 group-hover:scale-110 transition-transform`}>
                <item.icon className="h-6 w-6" />
             </div>

             <div className="flex items-baseline gap-2 mb-2">
                <h3 className="text-3xl font-black text-slate-900 dark:text-white">{item.count}</h3>
                <span className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{item.label}</span>
             </div>
             
             <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8">
                {item.description}
             </p>

             <Link to={item.link} className="flex items-center gap-2 text-slate-900 dark:text-white text-[11px] font-black uppercase tracking-widest hover:text-blue-600 group-hover:translate-x-1 transition-all">
                View Activity <ArrowRight className="h-4 w-4" />
             </Link>
          </div>
        ))}
      </div>

      {count === 0 && (
        <div className="mt-12 py-20 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center px-6">
           <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-xl mb-6">
              <Bell className="h-8 w-8 text-slate-300" />
           </div>
           <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight mb-2">All Caught Up!</h3>
           <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">No new notifications at the moment. Keep creating great content!</p>
        </div>
      )}
    </DashboardLayout>
  );
};

export default NotificationsPage;
