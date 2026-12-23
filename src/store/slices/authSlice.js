import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { jwtDecode } from 'jwt-decode';
import api from '../../api/axios';

export const SESSION_ACTIVITY_KEY = 'session_last_activity';
export const SESSION_START_KEY = 'session_started_at';

const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const decoded = jwtDecode(token);
    return !decoded?.exp || decoded.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

export const clearSessionStorage = () => {
  localStorage.removeItem('user');
  localStorage.removeItem(SESSION_ACTIVITY_KEY);
  localStorage.removeItem(SESSION_START_KEY);
};

const loadValidStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.refreshToken || isTokenExpired(parsed.refreshToken)) {
      clearSessionStorage();
      return null;
    }
    return parsed;
  } catch {
    clearSessionStorage();
    return null;
  }
};

const initSessionTimestamps = () => {
  const now = String(Date.now());
  localStorage.setItem(SESSION_START_KEY, now);
  localStorage.setItem(SESSION_ACTIVITY_KEY, now);
};

// Get valid user from localStorage (automatically purges expired sessions on load)
const user = loadValidStoredUser();

const initialState = {
  user: user,
  isAuthenticated: !!user,
  isLoading: false,
  error: null,
};

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/login', credentials);
      const data = response.data;
      localStorage.setItem('user', JSON.stringify(data));
      initSessionTimestamps();
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/register', userData);
      const data = response.data;
      localStorage.setItem('user', JSON.stringify(data));
      initSessionTimestamps();
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      const storedUser = localStorage.getItem('user');
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (user?.refreshToken) {
        await api.post('/auth/logout', null, {
          headers: { 'Refresh-Token': user.refreshToken },
        });
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Logout request failed'
      );
    } finally {
      clearSessionStorage();
    }
  }
);

export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await api.put('/auth/change-password', passwordData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to change password'
      );
    }
  }
);

export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async (email, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/auth/forgot-password?email=${encodeURIComponent(email)}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to send reset link'
      );
    }
  }
);

export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/reset-password', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to reset password'
      );
    }
  }
);

export const verifyEmailToken = createAsyncThunk(
  'auth/verifyEmail',
  async (token, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/auth/verify-email?token=${encodeURIComponent(token)}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to verify email'
      );
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetState: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(logout.rejected, (state, action) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      .addCase(changePassword.fulfilled, (state) => {
        // Password change revokes refresh tokens on backend; require fresh login
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
        clearSessionStorage();
      });
  },
});

export const { clearError, resetState } = authSlice.actions;
export default authSlice.reducer;