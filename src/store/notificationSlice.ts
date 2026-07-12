import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';
import type { RootState } from './store';

export type NotificationType = 'success' | 'info' | 'warning';

export interface NotificationState {
  isVisible: boolean;
  title: string;
  message: string;
  type: NotificationType;
}

const initialState: NotificationState = {
  isVisible: false,
  title: '',
  message: '',
  type: 'info',
};

export const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    showNotification: (
      state,
      action: PayloadAction<{ title: string; message: string; type: NotificationType }>
    ) => {
      state.isVisible = true;
      state.title = action.payload.title;
      state.message = action.payload.message;
      state.type = action.payload.type;
    },
    hideNotification: (state) => {
      state.isVisible = false;
    },
  },
});

export const { showNotification, hideNotification } = notificationSlice.actions;

export const selectNotification = (state: RootState) => state.notification;

export default notificationSlice.reducer;
