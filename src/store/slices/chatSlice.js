import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

const initialState = {
  isOpen: false,
  messages: [],
  previousInteractionId: null,
  aiConfigured: false,
  statusLoaded: false,
  isLoading: false,
  error: null,
};

export const fetchChatStatus = createAsyncThunk(
  'chat/fetchStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/chat/status');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Unable to load support status');
    }
  }
);

export const sendChatMessage = createAsyncThunk(
  'chat/sendMessage',
  async (
    { message, escalateToAdmin = false, recentHistory = [] },
    { getState, rejectWithValue }
  ) => {
    try {
      const { previousInteractionId } = getState().chat;
      const response = await api.post('/chat', {
        message,
        previousInteractionId,
        escalateToAdmin,
        recentHistory: recentHistory.slice(0, 6),
      });
      return {
        data: response.data,
        originalMessage: message,
        escalateToAdmin,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Could not reach support assistant. Please try again.'
      );
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    toggleChat: (state) => {
      state.isOpen = !state.isOpen;
    },
    closeChat: (state) => {
      state.isOpen = false;
    },
    resetChat: (state) => {
      state.messages = [];
      state.previousInteractionId = null;
      state.error = null;
    },
    clearChatError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChatStatus.fulfilled, (state, action) => {
        state.aiConfigured = Boolean(action.payload?.aiConfigured);
        state.statusLoaded = true;
      })
      .addCase(fetchChatStatus.rejected, (state) => {
        state.statusLoaded = true;
      })
      .addCase(sendChatMessage.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        if (!action.meta.arg.escalateToAdmin) {
          state.messages.push({
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            role: 'user',
            text: action.meta.arg.message,
          });
        }
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.isLoading = false;
        const { data } = action.payload;
        if (data.interactionId) {
          state.previousInteractionId = data.interactionId;
        }
        state.messages.push({
          id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'bot',
          text: data.reply,
          resolved: data.resolved,
          escalated: data.escalated,
          adminNotified: data.adminNotified,
          ticketId: data.ticketId,
          category: data.category,
          aiPowered: data.aiPowered,
          sourceQuery: action.payload.originalMessage,
        });
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { toggleChat, closeChat, resetChat, clearChatError } = chatSlice.actions;
export default chatSlice.reducer;
