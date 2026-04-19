import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import {
  Search,
  Eye,
  Trash2,
  Loader2,
  Plus,
  EyeOff,
  X,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import JoditEditor from 'jodit-react';
import toast from 'react-hot-toast';
import { highlightMatch } from '../utils/highlight';

const MyBlogsPage = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBlog, setNewBlog] = useState({
    title: '',
    subtitle: '',
    description: '',
    category: '',
    is_published: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBlogs = React.useMemo(() => {
    if (!searchQuery) return blogs;
    const lowerQ = searchQuery.toLowerCase();
    return blogs.filter(b => 
      b.title.toLowerCase().includes(lowerQ) ||
      b.category.toLowerCase().includes(lowerQ) ||
      (b.description && b.description.toLowerCase().includes(lowerQ))
    );
  }, [blogs, searchQuery]);

  const editorConfig = React.useMemo(() => ({
    readonly: false,
    placeholder: 'Start writing your blog...',
    askBeforePasteHTML: false,
    askBeforePasteFromWord: false,
    defaultActionOnPaste: 'insert_as_html',
    cleanHTML: {
      removeEmptyElements: false,
      fillEmptyParagraphs: false,
      replaceNBSP: false,
    }
  }), []);

  const fetchMyBlogs = async () => {
    try {
      const response = await api.get('/user/profile');
      if (response.data.success) {
        setBlogs(response.data.myBlogs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchMyBlogs();
  }, [isAuthenticated]);

  if (!isAuthenticated)
    return <Navigate to="/login" replace state={{ message: 'Please login to access your blogs.' }} />;

  const handleTogglePublish = async (id) => {
    try {
      const res = await api.post(`/blog/toggle_publish/${id}`);
      if (res.data.success) {
        setBlogs((prev) =>
          prev.map((b) => (b._id === id ? { ...b, is_published: !b.is_published } : b))
        );
        toast.success(`Blog ${res.data.message || 'publish status updated'}`);
      } else {
        toast.error(res.data.message || 'Failed to update publish status');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update publish status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return;
    try {
      const res = await api.post(`/blog/delete/${id}`);
      if (res.data.success) {
        setBlogs((prev) => prev.filter((b) => b._id !== id));
        toast.success('Blog deleted successfully');
      } else {
        toast.error(res.data.message || 'Failed to delete blog');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to delete blog');
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append(
        'blog',
        JSON.stringify({
          title: newBlog.title,
          subtitle: newBlog.subtitle,
          description: newBlog.description,
          category: newBlog.category,
          is_published: newBlog.is_published,
        })
      );
      formData.append('image', imageFile);

      const res = await api.post('/blog/add', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setShowAddModal(false);
        setNewBlog({
          title: '',
          subtitle: '',
          description: '',
          category: '',
          is_published: true,
        });
        setImageFile(null);
        fetchMyBlogs();
        toast.success('Blog created successfully!');
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Error adding blog');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">
            My Blogs
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
            Create and manage your own blogs.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" /> New Blog
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm shadow-slate-900/5">
        <div className="px-6 py-5 border-b border-slate-50 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search blogs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl py-2 pl-10 pr-4 text-[11px] font-semibold focus:outline-none focus:border-blue-500/50 text-slate-900 dark:text-white transition-all shadow-inner"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-950/50 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[2px] border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {filteredBlogs.map((blog) => (
                  <tr key={blog._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-5">
                      <p className="font-bold text-sm text-slate-800 dark:text-slate-200 group-hover:text-blue-600 transition-colors line-clamp-1">{highlightMatch(blog.title, searchQuery)}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{highlightMatch(blog.category, searchQuery)}</span>
                    </td>
                    <td className="px-6 py-5">
                      {blog.is_published ? (
                        <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-600 text-[9px] font-black uppercase tracking-widest rounded-full border border-emerald-500/10">Published</span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-600 text-[9px] font-black uppercase tracking-widest rounded-full border border-amber-500/10">Draft</span>
                      )}
                    </td>
                    <td className="px-6 py-5 text-[11px] font-bold text-slate-400 dark:text-slate-500 tracking-tight">{new Date(blog.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-5 text-right flex justify-end gap-2">
                      <button onClick={() => handleTogglePublish(blog._id)} title={blog.is_published ? 'Unpublish' : 'Publish'} className="p-2 bg-slate-50 dark:bg-slate-950 hover:bg-amber-500 hover:text-white rounded-lg text-slate-400 transition-all shadow-sm">
                        {blog.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button onClick={() => handleDelete(blog._id)} title="Delete Blog" className="p-2 bg-slate-50 dark:bg-slate-950 hover:bg-rose-600 hover:text-white rounded-lg text-slate-400 transition-all shadow-sm">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredBlogs.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-6 py-10 text-center text-slate-500 font-medium">
                      {searchQuery ? "No matching blogs found." : "You have not posted blogs yet. Create one above."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-900 z-10">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                Create New Blog
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] mb-2">Title</label>
                <input type="text" required value={newBlog.title} onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500/50 text-sm text-slate-900 dark:text-white font-medium" />
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] mb-2">Subtitle</label>
                <input type="text" required value={newBlog.subtitle} onChange={(e) => setNewBlog({ ...newBlog, subtitle: e.target.value })} className="w-full text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500/50 text-sm font-medium" />
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] mb-2">Category</label>
                <input type="text" required value={newBlog.category} onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value })} className="w-full bg-slate-50 text-slate-900 dark:text-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500/50 text-sm font-medium" />
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] mb-2">Description / Content</label>
                <div className="bg-white rounded-xl overflow-hidden text-slate-900 border border-slate-200">
                  <JoditEditor
                    value={newBlog.description}
                    config={editorConfig}
                    onBlur={newContent => setNewBlog({ ...newBlog, description: newContent })} 
                    tabIndex={1}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px] mb-2">Cover Image</label>
                <input type="file" required accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0  file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="publish-user-blog" checked={newBlog.is_published} onChange={(e) => setNewBlog({ ...newBlog, is_published: e.target.checked })} className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" />
                <label htmlFor="publish-user-blog" className="text-sm font-medium text-slate-700 dark:text-slate-300">Publish Immediately</label>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-black uppercase tracking-widest transition-all">Cancel</button>
                <button type="submit" disabled={submitting} className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Blog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MyBlogsPage;

