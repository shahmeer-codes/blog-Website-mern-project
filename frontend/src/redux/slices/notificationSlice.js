import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/user';

export const fetchNotificationCount = createAsyncThunk(
  'notifications/fetchCount',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      const response = await axios.get(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

export const clearNotifications = createAsyncThunk(
  'notifications/clear',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token;
      await axios.post(`${API_URL}/notifications/reset`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return true;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    count: 0,
    details: {
      newComments: 0,
      newStars: 0,
      newFollowers: 0
    },
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotificationCount.fulfilled, (state, action) => {
        state.count = action.payload.count;
        state.details = action.payload.details || state.details;
      })
      .addCase(clearNotifications.fulfilled, (state) => {
        state.count = 0;
        state.details = {
          newComments: 0,
          newStars: 0,
          newFollowers: 0
        };
      });
  },
});

export default notificationSlice.reducer;
