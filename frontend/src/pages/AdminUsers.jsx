import React, { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { fetchAdminUsers, deleteAdminUser, updateUserRole, clearAdminError } from '../redux/slices/adminSlice';
import toast from 'react-hot-toast';
import {
  Users, Search, Trash2, Loader2, Download, FileText, ChevronDown, Check, Shield, User, Filter, ArrowUpDown, Eye
} from 'lucide-react';
import { highlightMatch } from '../utils/highlight';

const AdminUsers = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { users, loading, error } = useSelector((state) => state.admin);
  const canAccess = isAuthenticated && user?.role === 'admin';

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date_desc');
  const [deletingId, setDeletingId] = useState(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  
  // Modals
  const [viewedUser, setViewedUser] = useState(null);

  useEffect(() => {
    if (canAccess) {
      dispatch(fetchAdminUsers());
    }
  }, [dispatch, canAccess]);

  useEffect(() => {
    if (error) {
       toast.error(error);
       dispatch(clearAdminError());
    }
  }, [error, dispatch]);

  const filteredAndSortedUsers = useMemo(() => {
    if (!users) return [];
    let result = [...users];

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(u => 
        u.username.toLowerCase().includes(q) || 
        u.email.toLowerCase().includes(q)
      );
    }

    // Filter
    if (roleFilter !== 'All') {
      result = result.filter(u => u.role.toLowerCase() === roleFilter.toLowerCase());
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'date_desc': return new Date(b.createdAt) - new Date(a.createdAt);
        case 'date_asc': return new Date(a.createdAt) - new Date(b.createdAt);
        case 'blogs_desc': return (b.totalBlogs || 0) - (a.totalBlogs || 0);
        case 'blogs_asc': return (a.totalBlogs || 0) - (b.totalBlogs || 0);
        default: return 0;
      }
    });

    return result;
  }, [users, searchQuery, roleFilter, sortBy]);

  // Pagination bounds
  const totalPages = Math.ceil(filteredAndSortedUsers.length / itemsPerPage) || 1;
  const paginatedUsers = filteredAndSortedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
      // Reset page if filters change bounds
      if (currentPage > totalPages) setCurrentPage(1);
  }, [totalPages, currentPage]);

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ message: 'Login required.' }} />;
  if (!canAccess) return <Navigate to="/login" replace state={{ message: 'Admin access only.' }} />;

  const handleDeleteUser = async (targetId) => {
     if (targetId === user.id) {
         return toast.error("You cannot delete your own account.");
     }
     if (!window.confirm("WARNING: This will cascade delete their account, blogs, and comments. Proceed?")) return;
     
     setDeletingId(targetId);
     const res = await dispatch(deleteAdminUser(targetId));
     setDeletingId(null);
     
     if (res.meta.requestStatus === 'fulfilled') {
        toast.success("User completely deleted.");
     }
  };

  const handleRoleChange = async (targetId, currentRole, e) => {
     const newRole = e.target.value;
     if (newRole === currentRole) return;
     if (targetId === user.id) {
         return toast.error("You cannot modify your own role.");
     }
     
     const res = await dispatch(updateUserRole({ id: targetId, role: newRole }));
     if (res.meta.requestStatus === 'fulfilled') {
        toast.success(`Role updated to ${newRole}`);
     }
  };

  const exportCSV = () => {
    if (!filteredAndSortedUsers.length) return toast.error("No data to export");
    const headers = ["Username", "Email", "Role", "Total Blogs", "Joined"];
    const rows = filteredAndSortedUsers.map(u => [
      u.username,
      u.email,
      u.role,
      u.totalBlogs || 0,
      new Date(u.createdAt).toISOString()
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `users_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Download started");
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">System Users</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Manage user accounts and administrative roles.</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-black uppercase tracking-widest shadow-sm transition-all"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm shadow-slate-900/5 mb-8">
        {/* Toolbar */}
        <div className="px-6 py-5 border-b border-slate-50 dark:border-slate-800 flex flex-col lg:flex-row items-center gap-4">
          <div className="relative w-full lg:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 focus-within:text-blue-600" />
            <input 
               type="text" 
               placeholder="Search by username or email..." 
               value={searchQuery}
               onChange={e => setSearchQuery(e.target.value)}
               className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold focus:outline-none focus:border-blue-500/50 text-slate-900 dark:text-white transition-all shadow-inner" 
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
             <div className="relative flex-1 sm:flex-none">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
                <select 
                   value={roleFilter} 
                   onChange={e => setRoleFilter(e.target.value)}
                   className="w-full sm:w-auto bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-8 pr-8 text-xs font-semibold focus:outline-none focus:border-blue-500/50 text-slate-900 dark:text-white appearance-none cursor-pointer"
                >
                   <option value="All">All Roles</option>
                   <option value="admin">Admin</option>
                   <option value="author">Author</option>
                   <option value="user">User</option>
                </select>
             </div>
             <div className="relative flex-1 sm:flex-none">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
                <select 
                   value={sortBy} 
                   onChange={e => setSortBy(e.target.value)}
                   className="w-full sm:w-auto bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl py-2.5 pl-8 pr-8 text-xs font-semibold focus:outline-none focus:border-blue-500/50 text-slate-900 dark:text-white appearance-none cursor-pointer"
                >
                   <option value="date_desc">Newest First</option>
                   <option value="date_asc">Oldest First</option>
                   <option value="blogs_desc">Most Blogs</option>
                   <option value="blogs_asc">Least Blogs</option>
                </select>
             </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[400px]">
          {loading && !users.length ? (
            <div className="w-full text-left p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                 <div key={i} className="animate-pulse flex gap-6 items-center p-4 border border-slate-100 rounded-2xl">
                    <div className="w-12 h-12 bg-slate-200 rounded-2xl"></div>
                    <div className="flex-1 space-y-2">
                       <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                       <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                    </div>
                    <div className="h-8 bg-slate-200 rounded w-20"></div>
                 </div>
              ))}
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-950/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[2px] border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4">Profile</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Engagement</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800 relative">
                {paginatedUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm relative">
                             <img src={u.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-full h-full object-cover" />
                             {u.role === 'admin' && <div className="absolute inset-0 ring-4 ring-inset ring-amber-500 rounded-2xl" />}
                          </div>
                          <div>
                             <p className="font-bold text-sm text-slate-800 dark:text-slate-200 group-hover:text-blue-600 transition-colors">{highlightMatch(u.username, searchQuery)}</p>
                             <p className="text-[10px] text-slate-500 font-bold mt-0.5">{highlightMatch(u.email, searchQuery)}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                       <select 
                         value={u.role}
                         onChange={(e) => handleRoleChange(u._id, u.role, e)}
                         disabled={u._id === user.id}
                         className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border focus:outline-none focus:ring-2 focus:border-transparent transition-all cursor-pointer ${
                           u.role === 'admin' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 focus:ring-amber-500' :
                           u.role === 'author' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 focus:ring-emerald-500' :
                           'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 focus:ring-slate-500'
                         } disabled:opacity-50`}
                       >
                          <option value="admin">Admin</option>
                          <option value="author">Author</option>
                          <option value="user">User</option>
                       </select>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-blue-500" />
                          <span className="text-sm font-black text-slate-700 dark:text-slate-300">{u.totalBlogs || 0} Blogs</span>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-tight">{new Date(u.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                           onClick={() => setViewedUser(u)}
                           className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:bg-blue-600 hover:border-blue-600 hover:text-white rounded-xl text-slate-400 transition-all shadow-sm active:scale-[0.95]"
                           title="View Profile Details"
                        >
                           <Eye className="h-4 w-4" />
                        </button>
                        {u._id !== user.id ? (
                          <button 
                            onClick={() => handleDeleteUser(u._id)} 
                            disabled={deletingId === u._id}
                            className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:bg-rose-600 hover:border-rose-600 hover:text-white rounded-xl text-slate-400 transition-all shadow-sm active:scale-[0.95]"
                            title="Delete User Cascade"
                          >
                            {deletingId === u._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                          </button>
                        ) : (
                           <span className="text-[9px] font-black uppercase text-slate-300 dark:text-slate-600 tracking-widest px-3">Active (Self)</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {(!paginatedUsers || paginatedUsers.length === 0) && (
                  <tr>
                    <td colSpan="5" className="px-6 py-20 text-center text-slate-500 font-medium">No users found matching your criteria.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">Page {currentPage} of {totalPages}</span>
            <div className="flex gap-2">
               <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-100 transition-colors"
               >
                 Prev
               </button>
               <button 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                  className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-100 transition-colors"
               >
                 Next
               </button>
            </div>
          </div>
        )}
      </div>

      {/* View Profile Modal */}
      {viewedUser && (
        <div className="fixed inset-0 bg-slate-950/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative">
              <div className="absolute top-0 w-full h-24 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-20"></div>
              <div className="relative p-6 flex flex-col items-center">
                 <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl mb-4 bg-slate-100">
                    <img src={viewedUser.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-full h-full object-cover" />
                 </div>
                 <h3 className="text-xl font-black text-slate-900 dark:text-white mb-1">{viewedUser.username}</h3>
                 <p className="text-sm font-medium text-slate-500 mb-6">{viewedUser.email}</p>
                 
                 <div className="w-full grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl text-center">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Blogs</p>
                       <p className="text-2xl font-black text-blue-600">{viewedUser.totalBlogs || 0}</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl text-center flex flex-col items-center justify-center">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">System Role</p>
                       <span className="text-xs font-bold px-3 py-1 bg-slate-200 dark:bg-slate-700 rounded-lg uppercase tracking-wider">{viewedUser.role}</span>
                    </div>
                 </div>
                 
                 <p className="text-[11px] font-semibold text-slate-400 mb-6">Joined on {new Date(viewedUser.createdAt).toLocaleDateString()}</p>
                 
                 <button 
                    onClick={() => setViewedUser(null)}
                    className="w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
                 >
                    Close Profile
                 </button>
              </div>
           </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default AdminUsers;
