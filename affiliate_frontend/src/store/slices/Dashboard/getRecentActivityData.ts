// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface RecentActivityData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface RecentActivityState {
  data: RecentActivityData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
}

const initialState: RecentActivityState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch dashboard card data
export const getRecentActivityData: any = createAsyncThunk<
  RecentActivityState,
  Params | undefined,
  { rejectValue: string }
>('admin/getRecentActivityData', async (params, { rejectWithValue }) => {
  const isAdmin = getIsAdmin();
  try {
    let url = isAdmin ? siteConfig.GET_RECENT_ACTIVITY_DATA_ADMIN_DASHBOARD : siteConfig.GET_RECENT_ACTIVITY_DATA_DASHBOARD;
    if (params?.currentPage && params?.pageSize) {
      url += `?page=${params.currentPage}&per_page=${params.pageSize}`;
    }
    const response = await authApi.get(url);
    if (response.status === 200 || response.status === 201) {
      // toast.success(response?.data?.message);
      return response?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch recent activity data',
    );
  }
});

const RecentActivityDataSlice = createSlice({
  name: 'RecentActivityData',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearRecentActivityData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getRecentActivityData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getRecentActivityData.fulfilled,
        (state, action: PayloadAction<RecentActivityData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getRecentActivityData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearRecentActivityData } = RecentActivityDataSlice.actions;
export default RecentActivityDataSlice.reducer;
