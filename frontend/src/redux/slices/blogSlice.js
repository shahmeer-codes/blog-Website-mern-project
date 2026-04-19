import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/blog';

// Utility for getting auth header
const getAuthHeader = () => {
  const token = localStorage.getItem('blog_token');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export const fetchBlogs = createAsyncThunk(
  'blog/fetchBlogs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/allblogs`);
      if (response.data.success) {
        return response.data.blogs;
      } else {
        return rejectWithValue(response.data.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const fetchBlogById = createAsyncThunk(
  'blog/fetchBlogById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      if (response.data.success) {
        return response.data.blog;
      } else {
        return rejectWithValue(response.data.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const addBlog = createAsyncThunk(
  'blog/addBlog',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/add`, formData, {
        headers: {
          ...getAuthHeader().headers,
          'Content-Type': 'multipart/form-data',
        },
      });
      if (response.data.success) {
        return response.data;
      } else {
        return rejectWithValue(response.data.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const deleteBlog = createAsyncThunk(
  'blog/deleteBlog',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/delete/${id}`, {}, getAuthHeader());
      if (response.data.success) {
        return id;
      } else {
        return rejectWithValue(response.data.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const togglePublish = createAsyncThunk(
  'blog/togglePublish',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/toggle_publish/${id}`, {}, getAuthHeader());
      if (response.data.success) {
        return id;
      } else {
        return rejectWithValue(response.data.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const fetchTrendingBlogs = createAsyncThunk(
  'blog/fetchTrendingBlogs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/trending`);
      if (response.data.success) {
        return response.data.blogs;
      }
      return rejectWithValue(response.data.message);
    } catch (error) {
       return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const toggleStarBlog = createAsyncThunk(
  'blog/toggleStarBlog',
  async (blogId, { rejectWithValue }) => {
    try {
      const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
      const response = await axios.post(`${BASE_URL}/user/star/${blogId}`, {}, getAuthHeader());
      if (response.data.success) {
        return { blogId, isStarred: response.data.isStarred };
      }
      return rejectWithValue(response.data.message);
    } catch (error) {
       return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const fetchFollowingFeed = createAsyncThunk(
  'blog/fetchFollowingFeed',
  async (_, { rejectWithValue }) => {
    try {
      const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
      const response = await axios.get(`${BASE_URL}/user/feed`, getAuthHeader());
      if (response.data.success) {
        return response.data.blogs;
      }
      return rejectWithValue(response.data.message);
    } catch (error) {
       return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

const blogSlice = createSlice({
  name: 'blog',
  initialState: {
    blogs: [],
    trendingBlogs: [],
    followingBlogs: [],
    currentBlog: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentBlog: (state) => {
      state.currentBlog = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Blogs
      .addCase(fetchBlogs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.loading = false;
        state.blogs = action.payload;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Trending Blogs
      .addCase(fetchTrendingBlogs.fulfilled, (state, action) => {
        state.trendingBlogs = action.payload;
      })
      // Fetch Following Feed
      .addCase(fetchFollowingFeed.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFollowingFeed.fulfilled, (state, action) => {
        state.loading = false;
        state.followingBlogs = action.payload;
      })
      .addCase(fetchFollowingFeed.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Blog By ID
      .addCase(fetchBlogById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBlogById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBlog = action.payload;
      })
      .addCase(fetchBlogById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add Blog
      .addCase(addBlog.pending, (state) => {
        state.loading = true;
      })
      .addCase(addBlog.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(addBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete Blog
      .addCase(deleteBlog.fulfilled, (state, action) => {
        state.blogs = state.blogs.filter((blog) => blog._id !== action.payload);
      })
      // Toggle Publish
      .addCase(togglePublish.fulfilled, (state, action) => {
        const blog = state.blogs.find((b) => b._id === action.payload);
        if (blog) {
          blog.is_published = !blog.is_published;
        }
      })
      // Toggle Star
      .addCase(toggleStarBlog.fulfilled, () => {
         // Re-fetching handles the state.
      });
  },
});

export const { clearCurrentBlog } = blogSlice.actions;
export default blogSlice.reducer;
