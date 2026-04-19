import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const safeDecodeJwt = (token) => {
  try {
    if (!token) return null;
    const base64UrlPayload = token.split('.')[1];
    if (!base64UrlPayload) return null;
    const base64 = base64UrlPayload.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = atob(base64);
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

const initialToken = localStorage.getItem('blog_token') || null;
const initialDecoded = initialToken ? safeDecodeJwt(initialToken) : null;

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/user/login`, credentials);
      if (response.data.success) {
        localStorage.setItem('blog_token', response.data.token);
        return response.data;
      } else {
        return rejectWithValue(response.data.message);
      }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const adminLogin = createAsyncThunk(
  'auth/adminLogin',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/admin/login`, credentials);
      if (!response.data?.success) {
        return rejectWithValue(response.data?.message || 'Admin login failed');
      }

      const token = response.data.token;
      localStorage.setItem('blog_token', token);
      const decoded = safeDecodeJwt(token);
      return { token, decoded };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Something went wrong');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/user/register`, userData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.get(`${API_URL}/user/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch profile');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (updates, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.put(`${API_URL}/user/update`, updates, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Update failed');
    }
  }
);

export const toggleFollowUser = createAsyncThunk(
  'auth/toggleFollow',
  async (targetUserId, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.post(`${API_URL}/user/follow/${targetUserId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return { targetUserId, isFollowing: response.data.isFollowing };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Follow toggle failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialDecoded
      ? {
          id: initialDecoded.id ?? null,
          email: initialDecoded.email ?? null,
          username: initialDecoded.email ? initialDecoded.email.split('@')[0] : null,
          role: initialDecoded.role ?? 'user',
        }
      : null,
    profile: null,
    myBlogs: [],
    starredBlogs: [],
    token: initialToken,
    isAuthenticated: !!initialToken,
    loading: false,
    error: null,
    registerSuccess: false,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.profile = null;
      state.token = null;
      state.isAuthenticated = false;
      state.myBlogs = [];
      state.starredBlogs = [];
      localStorage.removeItem('blog_token');
    },
    clearError: (state) => {
      state.error = null;
    },
    resetRegisterSuccess: (state) => {
      state.registerSuccess = false;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Admin login
      .addCase(adminLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = {
          id: action.payload.decoded?.id ?? null,
          email: action.payload.decoded?.email ?? null,
          username: action.payload.decoded?.email
            ? action.payload.decoded.email.split('@')[0]
            : 'Admin',
          role: 'admin',
        };
        state.isAuthenticated = true;
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Profile
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.profile = action.payload.user;
        state.myBlogs = action.payload.myBlogs;
        state.starredBlogs = action.payload.starredBlogs;
      })
      // Register
      .addCase(registerUser.fulfilled, (state) => {
        state.registerSuccess = true;
      })
      // Update Profile
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.profile = action.payload.user;
      });
  },
});

export const { logout, clearError, resetRegisterSuccess } = authSlice.actions;
export default authSlice.reducer;
