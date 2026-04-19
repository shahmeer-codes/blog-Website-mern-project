import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, clearError } from '../redux/slices/authSlice';
import { Camera, User, Mail, Shield, Bell, Loader2, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.auth);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    password: ''
  });
  const [previewImage, setPreviewImage] = useState(user?.profileImage || '');
  const [success, setSuccess] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingImage, setDeletingImage] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ message: 'Please login to access settings.' }} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(false);
    dispatch(clearError());

    const res = await dispatch(updateProfile(formData));
    if (res.meta.requestStatus === 'fulfilled') {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setSuccess(false);
    
    setPreviewImage(URL.createObjectURL(file));

    try {
      const data = new FormData();
      data.append("profileImage", file);
      
      const updateRes = await dispatch(updateProfile(data));
      if (updateRes.meta.requestStatus === 'fulfilled') {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        toast.error("Upload failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error uploading image");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteImage = async () => {
    if (!window.confirm("Are you sure you want to remove your profile picture?")) return;
    setDeletingImage(true);
    setSuccess(false);

    try {
      const data = new FormData();
      data.append("deleteProfileImage", "true");

      const updateRes = await dispatch(updateProfile(data));
      if (updateRes.meta.requestStatus === 'fulfilled') {
        const payloadUser = updateRes.payload?.user;
        setPreviewImage(payloadUser?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png");
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        toast.error("Delete failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting image");
    } finally {
      setDeletingImage(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-10">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Account Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Manage your profile, account security, and preferences.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-64 space-y-1 shrink-0">
          <button className="w-full px-4 py-3 rounded-xl bg-blue-600 text-white text-left font-bold flex items-center gap-3 shadow-lg shadow-blue-500/20">
            <User className="h-4 w-4" />
            <span className="text-[13px] uppercase tracking-wider">Profile Info</span>
          </button>
          <button className="w-full px-4 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 text-left font-bold flex items-center gap-3 transition-colors">
            <Shield className="h-4 w-4" />
            <span className="text-[13px] uppercase tracking-wider">Security</span>
          </button>
        </div>

        <div className="flex-1 space-y-8">
          {/* Status Messages */}
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-3 text-emerald-600 font-bold text-sm">
              <CheckCircle className="h-5 w-5" /> Profile updated successfully!
            </div>
          )}
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-center gap-3 text-rose-600 font-bold text-sm">
              <AlertCircle className="h-5 w-5" /> {error}
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
            <h3 className="text-base font-black text-slate-800 dark:text-white mb-8 uppercase tracking-tight">Profile View</h3>
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <div className="relative group">
                <div className="w-28 h-28 rounded-3xl overflow-hidden border-2 border-slate-100 dark:border-slate-800 ring-4 ring-blue-500/5 transition-all duration-500 bg-slate-50 dark:bg-slate-800 relative">
                  {uploadingImage || deletingImage ? (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
                       <Loader2 className="h-6 w-6 animate-spin text-white" />
                     </div>
                  ) : null}
                  <img src={previewImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} alt="Profile" className="w-full h-full object-cover" />
                </div>
                <button
                  type="button"
                  onClick={handleDeleteImage}
                  disabled={uploadingImage || deletingImage}
                  className="absolute -bottom-2 -left-2 p-2.5 bg-rose-600 rounded-2xl border-4 border-white dark:border-slate-900 text-white shadow-xl hover:bg-rose-500 overflow-hidden transition-transform cursor-pointer disabled:opacity-50 hover:scale-105 z-20"
                  title="Remove Profile Picture"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <div className="absolute -bottom-2 -right-2 p-2.5 bg-blue-600 rounded-2xl border-4 border-white dark:border-slate-900 text-white shadow-xl hover:bg-blue-500 overflow-hidden group-hover:scale-105 transition-transform cursor-pointer z-20">
                  <Camera className="h-4 w-4" />
                  <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </div>
              <div className="text-center sm:text-left">
                <p className="text-slate-900 dark:text-white font-bold mb-1">Display Image</p>
                <p className="text-slate-500 dark:text-slate-400 text-[11px] font-medium uppercase tracking-wider">Recommended: PNG/JPG/WEBP format.</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
            <h3 className="text-base font-black text-slate-800 dark:text-white mb-8 uppercase tracking-tight">Personal Information</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">Username</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-2.5 pl-11 pr-4 focus:outline-none focus:border-blue-500/50 transition-all text-sm font-semibold text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-2.5 pl-11 pr-4 focus:outline-none focus:border-blue-500/50 transition-all text-sm font-semibold text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[2px]">New Password (Leave blank to keep current)</label>
                <div className="relative group">
                  <Shield className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-2.5 pl-11 pr-4 focus:outline-none focus:border-blue-500/50 transition-all text-sm font-semibold text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="md:col-span-2 mt-4 flex justify-end gap-3 pt-6 border-t border-slate-50 dark:border-slate-800">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 bg-blue-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:scale-105 transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
