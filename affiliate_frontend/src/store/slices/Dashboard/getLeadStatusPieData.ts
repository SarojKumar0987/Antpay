// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface LeadStatusPieData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface LeadStatusPieState {
  data: LeadStatusPieData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  duration: string;
}

const initialState: LeadStatusPieState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch dashboard lead status pie data
export const getLeadStatusPieData: any = createAsyncThunk<
  LeadStatusPieState,
  Params | undefined,
  { rejectValue: string }
>('admin/getLeadStatusPieData', async (params, { rejectWithValue }) => {
  const isAdmin = getIsAdmin();
  try {
    let url = isAdmin ? siteConfig.GET_LEAD_STATUS_PIE_DATA_ADMIN_DASHBOARD : siteConfig.GET_LEAD_STATUS_PIE_DATA_DASHBOARD;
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
      err.response?.data?.message || 'Failed to fetch lead status pie data',
    );
  }
});

const leadStatusPieDataSlice = createSlice({
  name: 'leadStatusPieData',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearLeadStatusPieData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLeadStatusPieData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getLeadStatusPieData.fulfilled,
        (state, action: PayloadAction<LeadStatusPieData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getLeadStatusPieData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearLeadStatusPieData } = leadStatusPieDataSlice.actions;
export default leadStatusPieDataSlice.reducer;
