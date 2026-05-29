// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface CommissionEarningTrendData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface CommissionEarningTrendState {
  data: CommissionEarningTrendData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  duration: string;
}

const initialState: CommissionEarningTrendState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch dashboard commission earning data
export const getCommissionEarningTrendData: any = createAsyncThunk<
  CommissionEarningTrendState,
  Params | undefined,
  { rejectValue: string }
>('admin/getCommissionEarningTrendData', async (params, { rejectWithValue }) => {
  const isAdmin = getIsAdmin();
  try {
    let url = isAdmin ? siteConfig.GET_COMMISSION_EARNING_TREND_DATA_ADMIN_DASHBOARD : siteConfig.GET_COMMISSION_EARNING_TREND_DATA_DASHBOARD;
    if (params?.duration) {
      url += `?range=${params.duration}`;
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
      err.response?.data?.message || 'Failed to fetch commission earning trend data',
    );
  }
});

const commissionEarningDataSlice = createSlice({
  name: 'commissionEarningData',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearCommissionEarningData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCommissionEarningTrendData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getCommissionEarningTrendData.fulfilled,
        (state, action: PayloadAction<CommissionEarningTrendData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getCommissionEarningTrendData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearCommissionEarningData } = commissionEarningDataSlice.actions;
export default commissionEarningDataSlice.reducer;
