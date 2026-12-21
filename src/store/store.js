import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import profileReducer from './slices/profileSlice';
import adminReducer from './slices/adminSlice';
import eventReducer from './slices/eventSlice';
import directoryReducer from './slices/directorySlice';
import chatReducer from './slices/chatSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    admin: adminReducer,
    event: eventReducer,
    directory: directoryReducer,
    chat: chatReducer,
  },
});