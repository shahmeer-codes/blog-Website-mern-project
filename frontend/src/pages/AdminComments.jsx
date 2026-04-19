import React, { useEffect } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { fetchAdminComments, approveAdminComment, deleteAdminComment, clearAdminError } from '../redux/slices/adminSlice';
import toast from 'react-hot-toast';
import { 
  MessageSquare,
  Trash2,
  CheckCircle,
  Loader2,
  XCircle,
  Clock,
  User
} from 'lucide-react';

const AdminComments = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { comments = [], loading, error } = useSelector((state) => state.admin);
  const canAccess = isAuthenticated && user?.role === 'admin';

  useEffect(() => {
    if (canAccess) {
      dispatch(fetchAdminComments());
    }
  }, [dispatch, canAccess]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAdminError());
    }
  }, [error, dispatch]);

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ message: 'Login required.' }} />;
  if (!canAccess) return <Navigate to="/login" replace state={{ message: 'Admin access only.' }} />;

  const handleApprove = async (id) => {
    const res = await dispatch(approveAdminComment(id));
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Comment approved successfully');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this comment permanently?')) return;
    const res = await dispatch(deleteAdminComment(id));
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Comment removed');
    }
  };

  return (
    <AdminLayout>
      <div className="mb-10">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Comment Moderation</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Review and manage community interactions.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] overflow-hidden shadow-sm shadow-slate-900/5">
        <div className="px-10 py-8 border-b border-slate-50 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/30 dark:bg-slate-950/30">
           <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20">
                 <MessageSquare className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight">Recent Activity</h3>
           </div>
           <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
                Total: {comments?.length || 0}
              </span>
           </div>
        </div>
        
        <div className="overflow-x-auto">
          {loading && !comments.length ? (
             <div className="flex flex-col justify-center items-center py-24 gap-4">
                <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                <p className="text-xs font-black text-slate-400 uppercase tracking-[2px]">Fetching comments...</p>
             </div>
          ) : (
             <table className="w-full text-left">
               <thead>
                 <tr className="bg-slate-50/50 dark:bg-slate-950/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[3px] border-b border-slate-100 dark:border-slate-800">
                   <th className="px-10 py-5 w-1/4">Author</th>
                   <th className="px-6 py-5 w-1/3">Comment Content</th>
                   <th className="px-6 py-5 w-1/4">Context (Blog)</th>
                   <th className="px-6 py-5 w-40">Status</th>
                   <th className="px-10 py-5 text-right w-40">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50 dark:divide-slate-800 transition-all">
                 {(comments || []).map((comment) => (
                   <tr key={comment._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all group">
                     <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                              <User className="h-5 w-5 text-slate-400" />
                           </div>
                           <div>
                              <p className="font-black text-sm text-slate-800 dark:text-slate-200">{comment.name || 'Visitor'}</p>
                              <div className="flex items-center gap-1.5 mt-1 text-slate-400">
                                 <Clock className="h-3 w-3" />
                                 <span className="text-[10px] font-bold uppercase tracking-tight">{new Date(comment.createdAt).toLocaleDateString()}</span>
                              </div>
                           </div>
                        </div>
                     </td>
                     <td className="px-6 py-6">
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md line-clamp-3 italic">"{comment.content}"</p>
                     </td>
                     <td className="px-6 py-6 font-medium">
                        {comment.blog_id ? (
                            <div className="space-y-1">
                               <p className="text-xs font-black text-slate-800 dark:text-slate-300 line-clamp-1 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{comment.blog_id.title}</p>
                               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{comment.blog_id.category}</p>
                            </div>
                        ) : (
                            <span className="px-2 py-1 bg-rose-500/10 text-rose-500 text-[9px] font-black uppercase tracking-widest rounded-lg border border-rose-500/10">Orphaned Comment</span>
                        )}
                     </td>
                     <td className="px-6 py-6">
                        {comment.is_approved ? (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-500/20">
                               <CheckCircle className="h-3 w-3" /> Approved
                            </div>
                        ) : (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-amber-500/20">
                               <XCircle className="h-3 w-3" /> Pending
                            </div>
                        )}
                     </td>
                     <td className="px-10 py-6 text-right">
                       <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!comment.is_approved && (
                           <button 
                             onClick={() => handleApprove(comment._id)} 
                             className="p-2.5 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-500 hover:bg-emerald-600 hover:text-white rounded-xl transition-all shadow-sm"
                             title="Approve Comment"
                           >
                              <CheckCircle className="h-4.5 w-4.5" />
                           </button>
                        )}
                        <button 
                          onClick={() => handleDelete(comment._id)} 
                          className="p-2.5 bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-500 hover:bg-rose-600 hover:text-white rounded-xl transition-all shadow-sm"
                          title="Delete Comment"
                        >
                           <Trash2 className="h-4.5 w-4.5" />
                        </button>
                       </div>
                     </td>
                   </tr>
                 ))}
                 {(!comments || comments.length === 0) && (
                    <tr>
                       <td colSpan="5" className="px-10 py-32 text-center">
                          <div className="flex flex-col items-center gap-3">
                             <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center border border-slate-100 dark:border-slate-700">
                                <MessageSquare className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                             </div>
                             <p className="text-sm text-slate-400 font-black uppercase tracking-[2px]">No comments to display</p>
                          </div>
                       </td>
                    </tr>
                 )}
               </tbody>
             </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminComments;
