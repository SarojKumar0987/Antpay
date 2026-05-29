// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface AllDashboardCardData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface AllDashboardCardState {
  data: AllDashboardCardData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  duration: string;
}

const initialState: AllDashboardCardState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch dashboard card data
export const getAllDashboardCardData: any = createAsyncThunk<
  AllDashboardCardState,
  Params | undefined,
  { rejectValue: string }
>('admin/getAllDashboardCardData', async (params, { rejectWithValue }) => {
  const isAdmin = getIsAdmin();
  try {
    let url = isAdmin ? siteConfig.GET_ADMIN_CARD_DATA_DASHBOARD : siteConfig.GET_USER_CARD_DATA_DASHBOARD;
    if (params?.duration) {
      url += `?range=${params.duration}`;
    }
    const response = await authApi.get(url);
    if (response.status === 200 || response.status === 201) {
      // toast.success(response?.data?.message);
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch dashboard card data',
    );
  }
});

const allAllDashboardCardDataSlice = createSlice({
  name: 'allPayout',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearAllDashboardCardData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllDashboardCardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllDashboardCardData.fulfilled,
        (state, action: PayloadAction<AllDashboardCardData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getAllDashboardCardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearAllDashboardCardData } = allAllDashboardCardDataSlice.actions;
export default allAllDashboardCardDataSlice.reducer;
