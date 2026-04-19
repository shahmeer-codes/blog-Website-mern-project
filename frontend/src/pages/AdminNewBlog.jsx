import React, { useState, useMemo } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import { createAdminBlog } from '../redux/slices/adminSlice';
import JoditEditor from 'jodit-react';
import toast from 'react-hot-toast';
import {
  FileText, Image, Tag, Type, AlignLeft,
  Upload, Eye, EyeOff, Loader2, ArrowLeft,
  CheckCircle, Sparkles
} from 'lucide-react';

const AdminNewBlog = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const canAccess = isAuthenticated && user?.role === 'admin';

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    category: '',
    description: '',
    is_published: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const editorConfig = useMemo(() => ({
    readonly: false,
    placeholder: 'Write your full blog content here...',
    height: 450,
    askBeforePasteHTML: false,
    askBeforePasteFromWord: false,
    defaultActionOnPaste: 'insert_as_html',
    toolbarAdaptive: false,
    buttons: [
      'bold', 'italic', 'underline', 'strikethrough', '|',
      'font', 'fontsize', '|',
      'ul', 'ol', '|',
      'indent', 'outdent', '|',
      'left', 'center', 'right', 'justify', '|',
      'link', 'image', '|',
      'hr', 'table', '|',
      'undo', 'redo', '|',
      'source', 'fullsize'
    ],
    cleanHTML: {
      removeEmptyElements: false,
      fillEmptyParagraphs: false,
      replaceNBSP: false,
    }
  }), []);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!canAccess) return <Navigate to="/admin" replace />;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) return toast.error('Please upload a cover image');
    if (!form.description || form.description === '<p><br></p>') return toast.error('Please add blog content');

    setSubmitting(true);
    const formData = new FormData();
    formData.append('blog', JSON.stringify({
      title: form.title,
      subtitle: form.subtitle,
      description: form.description,
      category: form.category,
      is_published: form.is_published,
    }));
    formData.append('image', imageFile);

    const res = await dispatch(createAdminBlog(formData));
    setSubmitting(false);

    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Blog published successfully!');
      navigate('/admin/blogs');
    } else {
      toast.error(res.payload?.message || 'Failed to create blog');
    }
  };

  const categories = ['Technology', 'Science', 'Travel', 'Health', 'Business', 'Art', 'Food', 'Education', 'Sports', 'Entertainment'];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex items-center gap-4 mb-10">
        <button
          onClick={() => navigate('/admin/blogs')}
          className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-slate-400 hover:text-blue-600 hover:border-blue-500/30 transition-all shadow-sm"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight flex items-center gap-3">
            <Sparkles className="h-6 w-6 text-blue-600" />
            Create New Blog
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Craft and publish a new article to the platform</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main Content Column */}
          <div className="xl:col-span-2 space-y-6">

            {/* Title */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-blue-600/10 rounded-xl">
                  <Type className="h-4 w-4 text-blue-600" />
                </div>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-[3px]">Blog Title & Subtitle</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[3px] mb-2 ml-1">Main Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Enter a compelling blog title..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl px-5 py-4 text-base font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all placeholder-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[3px] mb-2 ml-1">Subtitle / Hook *</label>
                  <input
                    type="text"
                    required
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="A short hook that grabs readers..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl px-5 py-4 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all placeholder-slate-300"
                  />
                </div>
              </div>
            </div>

            {/* Rich Text Editor */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-purple-600/10 rounded-xl">
                  <AlignLeft className="h-4 w-4 text-purple-600" />
                </div>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-[3px]">Blog Content *</h3>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
                <JoditEditor
                  value={form.description}
                  config={editorConfig}
                  onBlur={(newContent) => setForm({ ...form, description: newContent })}
                />
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-6">

            {/* Publish Settings */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-emerald-600/10 rounded-xl">
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                </div>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-[3px]">Publish Settings</h3>
              </div>

              {/* Toggle */}
              <div
                onClick={() => setForm({ ...form, is_published: !form.is_published })}
                className={`relative flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all select-none ${
                  form.is_published
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-amber-500/30 bg-amber-500/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  {form.is_published
                    ? <Eye className="h-5 w-5 text-emerald-600" />
                    : <EyeOff className="h-5 w-5 text-amber-600" />
                  }
                  <div>
                    <p className={`text-xs font-black uppercase tracking-widest ${form.is_published ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                      {form.is_published ? 'Published' : 'Draft'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                      {form.is_published ? 'Visible to all users' : 'Only you can see this'}
                    </p>
                  </div>
                </div>
                <div className={`w-11 h-6 rounded-full transition-all duration-300 relative ${form.is_published ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${form.is_published ? 'left-6' : 'left-1'}`} />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full flex items-center justify-center gap-3 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-[3px] shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Publishing...</>
                ) : (
                  <><Sparkles className="h-4 w-4" /> Publish Blog</>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('/admin/blogs')}
                className="mt-3 w-full py-3.5 bg-slate-50 dark:bg-slate-950 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-slate-100 dark:border-slate-800"
              >
                Cancel
              </button>
            </div>

            {/* Category */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-amber-600/10 rounded-xl">
                  <Tag className="h-4 w-4 text-amber-600" />
                </div>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-[3px]">Category *</h3>
              </div>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all cursor-pointer appearance-none"
              >
                <option value="">Select a category...</option>
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="mt-4">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[3px] mb-2 ml-1">Or Enter Custom</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g. Cybersecurity"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl px-5 py-3 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all placeholder-slate-300"
                />
              </div>
            </div>

            {/* Cover Image */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-rose-600/10 rounded-xl">
                  <Image className="h-4 w-4 text-rose-600" />
                </div>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-[3px]">Cover Image *</h3>
              </div>

              {imagePreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
                  <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                  <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <label className="cursor-pointer px-4 py-2 bg-white rounded-xl text-xs font-black text-slate-800 uppercase tracking-widest">
                      Change Image
                      <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    </label>
                  </div>
                </div>
              ) : (
                <label className="block w-full h-36 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-all group">
                  <div className="h-full flex flex-col items-center justify-center gap-3">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors">
                      <Upload className="h-5 w-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-black text-slate-500 uppercase tracking-widest group-hover:text-blue-600 transition-colors">Upload Cover</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">PNG, JPG, WEBP supported</p>
                    </div>
                  </div>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
};

export default AdminNewBlog;
