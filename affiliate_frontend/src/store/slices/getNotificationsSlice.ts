import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';


interface GetNotificationState {
  notifications: Notification[];
  loading: boolean;
  error: string | null;
}

const initialState: GetNotificationState = {
  notifications: [],
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

export const getNotifications: any = createAsyncThunk<
  Notification[],
  void,
  { rejectValue: string }
>('notifications/getAll', async (_, { rejectWithValue }) => {
  try {
    const isAdmin = getIsAdmin();

    const url = isAdmin
      ? siteConfig.GET_NOTIFICATIONS_ADMIN
      : siteConfig.GET_NOTIFICATIONS_USER;

    const response = await authApi.get(url);

    if (response.data.status) {
      return response.data;
    } else {
      toast.error(response.data.message || 'Failed to fetch notifications');
      return rejectWithValue(response.data.message || 'Failed to fetch notifications');
    }
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Something went wrong');
    return rejectWithValue(err.response?.data?.message || 'Something went wrong');
  }
});

const getNotificationsSlice = createSlice({
  name: 'getNotifications',
  initialState,
  reducers: {
    clearNotifications: (state) => {
      state.notifications = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getNotifications.fulfilled,
        (state, action: PayloadAction<Notification[]>) => {
          state.loading = false;
          state.notifications = action.payload;
        },
      )
      .addCase(
        getNotifications.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearNotifications } = getNotificationsSlice.actions;
export default getNotificationsSlice.reducer;