import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';

interface DeleteNotificationState {
  success: boolean;
  loading: boolean;
  error: string | null;
  deletedNotificationId: string | null;
}

const initialState: DeleteNotificationState = {
  success: false,
  loading: false,
  error: null,
  deletedNotificationId: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

export const deleteNotification: any = createAsyncThunk<
  { id: string },
  string,
  { rejectValue: string }
>('notifications/delete', async (notificationId, { rejectWithValue }) => {
  try {
    const isAdmin = getIsAdmin();

    if(!isAdmin) {
      return rejectWithValue('You are Unauthorized to delete notification');
    }

    const url = `${siteConfig.DELETE_NOTIFICATION_ADMIN}/${notificationId}`;

    const response = await authApi.delete(url);

    if (response.data.status) {
      toast.success('Notification deleted successfully');
      return { id: notificationId };
    } else {
      toast.error(response.data.message || 'Failed to delete notification');
      return rejectWithValue(
        response.data.message || 'Failed to delete notification',
      );
    }
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Something went wrong');
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const deleteNotificationSlice = createSlice({
  name: 'deleteNotification',
  initialState,
  reducers: {
    resetDeleteNotificationState: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
      state.deletedNotificationId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteNotification.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(
        deleteNotification.fulfilled,
        (state, action: PayloadAction<{ id: string }>) => {
          state.loading = false;
          state.success = true;
          state.deletedNotificationId = action.payload.id;
        },
      )
      .addCase(
        deleteNotification.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
          state.success = false;
        },
      );
  },
});

export const { resetDeleteNotificationState } = deleteNotificationSlice.actions;
export default deleteNotificationSlice.reducer;
