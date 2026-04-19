import React, { useEffect, useState, useMemo } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import JoditEditor from 'jodit-react';
import { 
  fetchAdminBlogs, 
  deleteAdminBlog, 
  updateAdminBlog, 
  toggleAdminBlogStatus, 
  bulkDeleteAdminBlogs 
} from '../redux/slices/adminSlice';
import {
  FileText,
  Search,
  Eye,
  Trash2,
  Loader2,
  Plus,
  EyeOff,
  X,
  Edit,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpDown,
  MoreVertical,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const AdminBlogs = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user: authUser } = useSelector((state) => state.auth);
  const { blogs, loading, error } = useSelector((state) => state.admin);
  const canAccess = isAuthenticated && authUser?.role === 'admin';

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, published, draft
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('latest'); // latest, top_rated, most_starred

  // Selection & Pagination State
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals State
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [currentBlog, setCurrentBlog] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', subtitle: '', category: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (canAccess) {
      dispatch(fetchAdminBlogs());
    }
  }, [dispatch, canAccess]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!canAccess) return <Navigate to="/dashboard" replace />;

  // Logic: Filter & Sort
  const processedBlogs = useMemo(() => {
    let result = Array.isArray(blogs) ? [...blogs] : [];

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(b => 
        b.title.toLowerCase().includes(q) || 
        b.author?.username?.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    }

    // Status Filter
    if (statusFilter !== 'all') {
      const isPub = statusFilter === 'published';
      result = result.filter(b => b.is_published === isPub);
    }

    // Category Filter
    if (categoryFilter !== 'all') {
      result = result.filter(b => b.category === categoryFilter);
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'latest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'top_rated') return b.rating_avg - a.rating_avg;
      if (sortBy === 'most_starred') return (b.stars?.length || 0) - (a.stars?.length || 0);
      return 0;
    });

    return result;
  }, [blogs, searchQuery, statusFilter, categoryFilter, sortBy]);

  // Logic: Pagination
  const totalPages = Math.ceil(processedBlogs.length / itemsPerPage);
  const currentBlogs = processedBlogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const categories = ['all', ...new Set((blogs || []).map(b => b.category))];

  // Handlers
  const handleToggleStatus = (id) => {
    dispatch(toggleAdminBlogStatus(id)).then(res => {
      if (res.meta.requestStatus === 'fulfilled') toast.success('Status updated');
    });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this blog forever?')) {
      dispatch(deleteAdminBlog(id)).then(res => {
        if (res.meta.requestStatus === 'fulfilled') toast.success('Blog removed');
      });
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Delete ${selectedIds.length} blogs?`)) {
      dispatch(bulkDeleteAdminBlogs(selectedIds)).then(res => {
        if (res.meta.requestStatus === 'fulfilled') {
          toast.success('Selected blogs deleted');
          setSelectedIds([]);
        }
      });
    }
  };

  const openEdit = (blog) => {
    setCurrentBlog(blog);
    setEditForm({ 
      title: blog.title, 
      subtitle: blog.subtitle, 
      category: blog.category, 
      description: blog.description 
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await dispatch(updateAdminBlog({ id: currentBlog._id, data: editForm }));
    setSubmitting(false);
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Blog updated successfully');
      setShowEditModal(false);
    }
  };

  const openPreview = (blog) => {
    setCurrentBlog(blog);
    setShowPreviewModal(true);
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === currentBlogs.length) setSelectedIds([]);
    else setSelectedIds(currentBlogs.map(b => b._id));
  };

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Blog Management</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Moderate and manage platform content flawlessly.</p>
        </div>
        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <button 
              onClick={handleBulkDelete}
              className="flex items-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-rose-500/20 transition-all active:scale-95"
            >
              <Trash2 className="h-4 w-4" /> Bulk Delete ({selectedIds.length})
            </button>
          )}
          <Link to="/admin/blogs/new" className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-95">
            <Plus className="h-4 w-4" /> New Blog
          </Link>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="relative group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
          <input 
            type="text" 
            placeholder="Search blogs..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl py-3 pl-10 pr-4 text-sm font-medium focus:outline-none focus:border-blue-500/50 text-slate-900 dark:text-white shadow-sm"
          />
        </div>
        
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm font-bold text-slate-600 dark:text-slate-400 focus:outline-none cursor-pointer shadow-sm"
        >
          <option value="all">Status: All</option>
          <option value="published">Status: Published</option>
          <option value="draft">Status: Drafts</option>
        </select>

        <select 
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm font-bold text-slate-600 dark:text-slate-400 focus:outline-none cursor-pointer shadow-sm"
        >
          {categories.map(c => <option key={c} value={c}>Category: {c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
        </select>

        <select 
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-3 text-sm font-bold text-slate-600 dark:text-slate-400 focus:outline-none cursor-pointer shadow-sm"
        >
          <option value="latest">Sort: Latest</option>
          <option value="top_rated">Sort: Highest Rated</option>
          <option value="most_starred">Sort: Most Starred</option>
        </select>
      </div>

      {/* Table Content */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] overflow-hidden shadow-xl shadow-slate-900/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-50 dark:border-slate-800">
                <th className="px-6 py-5 text-center w-12">
                   <input 
                    type="checkbox" 
                    checked={selectedIds.length > 0 && selectedIds.length === currentBlogs.length}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-slate-200 dark:border-slate-700 text-blue-600 focus:ring-blue-500" 
                   />
                </th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">Thumbnail \ Title</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">Author</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">Category</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">Status</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">Stats</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-32">
                    <div className="flex flex-col items-center gap-4">
                      <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                      <p className="text-sm font-bold text-slate-400 animate-pulse uppercase tracking-[2px]">Processing Blogs...</p>
                    </div>
                  </td>
                </tr>
              ) : currentBlogs.length === 0 ? (
                <tr>
                   <td colSpan="7" className="py-20 text-center">
                      <div className="flex flex-col items-center gap-4 opacity-40">
                         <FileText className="h-16 w-16 text-slate-300" />
                         <p className="text-lg font-bold text-slate-400 capitalize">No blogs found in this view</p>
                      </div>
                   </td>
                </tr>
              ) : currentBlogs.map((blog) => (
                <tr key={blog._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all duration-300 group">
                  <td className="px-6 py-5 text-center">
                    <input 
                      type="checkbox" 
                      checked={selectedIds.includes(blog._id)}
                      onChange={() => toggleSelect(blog._id)}
                      className="w-4 h-4 rounded border-slate-200 dark:border-slate-700 text-blue-600 focus:ring-blue-500" 
                    />
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-100 dark:border-slate-700 shadow-sm shrink-0">
                        <img src={blog.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-black text-slate-800 dark:text-white truncate group-hover:text-blue-600 transition-colors uppercase tracking-tight">{blog.title}</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Created: {new Date(blog.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-[10px] font-black text-blue-600">
                          {blog.author?.username?.charAt(0)}
                       </div>
                       <p className="text-xs font-bold text-slate-600 dark:text-slate-300">{blog.author?.username || 'System'}</p>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest border border-slate-200 dark:border-slate-700">
                      {blog.category}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <button onClick={() => handleToggleStatus(blog._id)} className="focus:outline-none transition-transform active:scale-90">
                      {blog.is_published ? (
                        <div className="flex items-center gap-2 group/status">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/10 group-hover/status:bg-emerald-500 group-hover/status:text-white transition-all">Published</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group/status">
                          <div className="w-2 h-2 rounded-full bg-amber-500" />
                          <span className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/10 group-hover/status:bg-amber-500 group-hover/status:text-white transition-all">Draft</span>
                        </div>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-1">
                      <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Rating: <span className="text-blue-600">{blog.rating_avg}</span></p>
                      <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">Stars: <span className="text-blue-600">{blog.stars?.length || 0}</span></p>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={() => openPreview(blog)} className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded-xl transition-all" title="Preview">
                        <Eye className="h-4.5 w-4.5" />
                      </button>
                      <a href={`/blog/${blog._id}`} target="_blank" rel="noopener noreferrer" className="p-2.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/10 rounded-xl transition-all" title="View in Tab">
                        <ExternalLink className="h-4.5 w-4.5" />
                      </a>
                      <button onClick={() => openEdit(blog)} className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/10 rounded-xl transition-all" title="Edit">
                        <Edit className="h-4.5 w-4.5" />
                      </button>
                      <button onClick={() => handleDelete(blog._id)} className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded-xl transition-all" title="Delete">
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                    {/* Fallback for mobile/touch */}
                    <div className="md:hidden">
                       <MoreVertical className="h-5 w-5 text-slate-400" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        <div className="px-6 py-6 border-t border-slate-50 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/30 dark:bg-slate-950/30">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Showing <span className="text-slate-900 dark:text-white">{currentBlogs.length}</span> of <span className="text-slate-900 dark:text-white">{processedBlogs.length}</span> Blogs
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              className="p-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-all shadow-sm"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1 mx-2">
              {[...Array(totalPages)].map((_, i) => (
                <button 
                  key={i} 
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 rounded-xl text-[10px] font-black transition-all ${currentPage === i + 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
              className="p-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-all shadow-sm"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && currentBlog && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col overflow-hidden">
            <div className="px-10 py-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
               <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Edit Blog Content</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Refining: {currentBlog.title}</p>
               </div>
               <button onClick={() => setShowEditModal(false)} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 hover:text-rose-600 transition-all"><X className="h-6 w-6" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
               <form onSubmit={handleEditSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[3px] ml-1">Hero Title</label>
                        <input value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[3px] ml-1">Category Label</label>
                        <input value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all" />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[3px] ml-1">Subtext / Hook</label>
                     <input value={editForm.subtitle} onChange={e => setEditForm({...editForm, subtitle: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[3px] ml-1">Rich Content Editor</label>
                     <div className="rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800">
                        <JoditEditor
                           value={editForm.description}
                           onBlur={val => setEditForm({...editForm, description: val})}
                        />
                     </div>
                  </div>
                  <div className="pt-6 border-t border-slate-50 dark:border-slate-800 flex justify-end gap-3">
                     <button type="button" onClick={() => setShowEditModal(false)} className="px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all">Discard Changes</button>
                     <button type="submit" disabled={submitting} className="flex items-center gap-3 px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-[3px] shadow-xl shadow-blue-500/20 transition-all disabled:opacity-50">
                        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Commit Updates'}
                     </button>
                  </div>
               </form>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && currentBlog && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in zoom-in-95 duration-300">
           <div className="bg-white dark:bg-slate-900 w-full max-w-4xl h-[85vh] rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col overflow-hidden relative">
              <button onClick={() => setShowPreviewModal(false)} className="absolute top-8 right-8 p-3 bg-white/20 hover:bg-rose-600 text-white rounded-2xl transition-all z-20 backdrop-blur-md"><X className="h-6 w-6" /></button>
              
              <div className="h-80 relative shrink-0">
                 <img src={currentBlog.image} alt="" className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent flex flex-col justify-end p-12">
                     <span className="w-fit px-3 py-1 bg-blue-600 text-white rounded-full text-[9px] font-black uppercase tracking-[3px] border border-blue-400/30 mb-4">{currentBlog.category}</span>
                     <h2 className="text-4xl font-black text-white uppercase tracking-tight leading-none mb-2">{currentBlog.title}</h2>
                     <p className="text-slate-300 font-bold text-lg uppercase tracking-wider">{currentBlog.subtitle}</p>
                 </div>
              </div>

              <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                 <div className="prose prose-slate dark:prose-invert max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: currentBlog.description }} className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium" />
                 </div>
              </div>
              
              <div className="px-12 py-8 bg-slate-50/50 dark:bg-slate-950/50 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xs font-black text-blue-600">{currentBlog.author?.username?.charAt(0)}</div>
                    <div>
                       <p className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-wider">{currentBlog.author?.username || 'System'}</p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Platform Author</p>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <div className="px-6 py-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Impact Score</p>
                       <p className="text-xs font-black text-blue-600 uppercase tracking-widest">★ {currentBlog.rating_avg} Rating</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminBlogs;
