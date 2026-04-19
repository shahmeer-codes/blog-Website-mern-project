import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/admin';

// Reusable config builder
const getAuthHeaders = (getState) => {
  const token = getState().auth.token || localStorage.getItem('blog_token');
  return {
    headers: { Authorization: `Bearer ${token}` }
  };
};

export const fetchAdminDashboard = createAsyncThunk(
  'admin/fetchDashboard',
  async (_, { getState, rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/dashboard`, getAuthHeaders(getState));
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const fetchAdminUsers = createAsyncThunk(
  'admin/fetchUsers',
  async (_, { getState, rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/users`, getAuthHeaders(getState));
      return response.data.users;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const deleteAdminUser = createAsyncThunk(
  'admin/deleteUser',
  async (id, { getState, rejectWithValue }) => {
    try {
      const response = await axios.delete(`${API_URL}/users/${id}`, getAuthHeaders(getState));
      if (!response.data.success) {
          return rejectWithValue(response.data);
      }
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const updateUserRole = createAsyncThunk(
  'admin/updateRole',
  async ({ id, role }, { getState, rejectWithValue }) => {
    try {
      const response = await axios.put(`${API_URL}/users/${id}/role`, { role }, getAuthHeaders(getState));
      if (!response.data.success) {
          return rejectWithValue(response.data);
      }
      return response.data.user;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const fetchAdminBlogs = createAsyncThunk(
  'admin/fetchBlogs',
  async (_, { getState, rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/blogs`, getAuthHeaders(getState));
      return response.data.blogs;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const deleteAdminBlog = createAsyncThunk(
  'admin/deleteBlog',
  async (id, { getState, rejectWithValue }) => {
    try {
      const response = await axios.delete(`${API_URL}/blogs/${id}`, getAuthHeaders(getState));
      if (!response.data.success) return rejectWithValue(response.data);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const updateAdminBlog = createAsyncThunk(
  'admin/updateBlog',
  async ({ id, data }, { getState, rejectWithValue }) => {
    try {
      const response = await axios.put(`${API_URL}/blogs/${id}`, data, getAuthHeaders(getState));
      if (!response.data.success) return rejectWithValue(response.data);
      return response.data.blog;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const toggleAdminBlogStatus = createAsyncThunk(
  'admin/togglePublish',
  async (id, { getState, rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/blogs/toggle/${id}`, {}, getAuthHeaders(getState));
      if (!response.data.success) return rejectWithValue(response.data);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const bulkDeleteAdminBlogs = createAsyncThunk(
  'admin/bulkDeleteBlogs',
  async (ids, { getState, rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/blogs/bulk_delete`, { ids }, getAuthHeaders(getState));
      if (!response.data.success) return rejectWithValue(response.data);
      return ids;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const createAdminBlog = createAsyncThunk(
  'admin/createBlog',
  async (formData, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token || localStorage.getItem('blog_token');
      const response = await axios.post(`${API_URL}/blogs`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      if (!response.data.success) return rejectWithValue(response.data);
      return response.data.blog;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const fetchAdminComments = createAsyncThunk(
  'admin/fetchComments',
  async (_, { getState, rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/all_comments`, getAuthHeaders(getState));
      return response.data.comments;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const approveAdminComment = createAsyncThunk(
  'admin/approveComment',
  async (id, { getState, rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/approved_comment/${id}`, {}, getAuthHeaders(getState));
      if (!response.data.success) return rejectWithValue(response.data);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const deleteAdminComment = createAsyncThunk(
  'admin/deleteComment',
  async (id, { getState, rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/delete_comment/${id}`, {}, getAuthHeaders(getState));
      if (!response.data.success) return rejectWithValue(response.data);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data);
    }
  }
);

const initialState = {
  dashboard: null,
  users: [],
  blogs: [],
  comments: [],
  loading: false,
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // Dashboard
    builder.addCase(fetchAdminDashboard.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAdminDashboard.fulfilled, (state, action) => {
      state.loading = false;
      state.dashboard = action.payload.dashboard;
    });
    builder.addCase(fetchAdminDashboard.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload?.message || 'Failed to load dashboard';
    });
    
    // Users
    builder.addCase(fetchAdminUsers.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAdminUsers.fulfilled, (state, action) => {
      state.loading = false;
      state.users = action.payload;
    });
    builder.addCase(fetchAdminUsers.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload?.message || 'Failed to load users';
    });

    // Blogs
    builder.addCase(fetchAdminBlogs.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAdminBlogs.fulfilled, (state, action) => {
      state.loading = false;
      state.blogs = action.payload;
    });
    builder.addCase(fetchAdminBlogs.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload?.message || 'Failed to load blogs';
    });

    // Comments
    builder.addCase(fetchAdminComments.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAdminComments.fulfilled, (state, action) => {
      state.loading = false;
      state.comments = action.payload;
    });
    builder.addCase(fetchAdminComments.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload?.message || 'Failed to load comments';
    });

    // Delete Blog
    builder.addCase(deleteAdminBlog.fulfilled, (state, action) => {
      state.blogs = state.blogs.filter(b => b._id !== action.payload);
    });

    // Update Blog
    builder.addCase(updateAdminBlog.fulfilled, (state, action) => {
      state.blogs = (state.blogs || []).map(b => b._id === action.payload._id ? action.payload : b);
    });

    // Create Blog
    builder.addCase(createAdminBlog.fulfilled, (state, action) => {
      if (Array.isArray(state.blogs)) {
        state.blogs.unshift(action.payload);
      }
    });

    // Toggle Status
    builder.addCase(toggleAdminBlogStatus.fulfilled, (state, action) => {
      const blog = (state.blogs || []).find(b => b._id === action.payload);
      if (blog) blog.is_published = !blog.is_published;
    });

    // Bulk Delete
    builder.addCase(bulkDeleteAdminBlogs.fulfilled, (state, action) => {
      const deletedIds = action.payload;
      state.blogs = (state.blogs || []).filter(b => !deletedIds.includes(b._id));
    });

    // Delete Comment
    builder.addCase(deleteAdminComment.fulfilled, (state, action) => {
      state.comments = state.comments.filter(c => c._id !== action.payload);
    });

    // Approve Comment
    builder.addCase(approveAdminComment.fulfilled, (state, action) => {
      const comment = state.comments.find(c => c._id === action.payload);
      if (comment) comment.is_approved = true;
    });

    // Delete User
    builder.addCase(deleteAdminUser.fulfilled, (state, action) => {
      state.users = state.users.filter(u => u._id !== action.payload);
    });

    // Update Role
    builder.addCase(updateUserRole.fulfilled, (state, action) => {
       const user = action.payload;
       state.users = (state.users || []).map(u => u._id === user._id ? { ...u, role: user.role } : u);
    });
  }
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
