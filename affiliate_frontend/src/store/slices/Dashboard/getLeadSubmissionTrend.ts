// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface LeadSubmissionTrendData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface LeadSubmissionTrendState {
  data: LeadSubmissionTrendData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
 duration: string;
}

const initialState: LeadSubmissionTrendState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch dashboard card data
export const getLeadSubmissionTrendData: any = createAsyncThunk<
  LeadSubmissionTrendState,
  Params | undefined,
  { rejectValue: string }
>('admin/getLeadSubmissionTrendData', async (params, { rejectWithValue }) => {
  const isAdmin = getIsAdmin();
  try {
    let url = isAdmin ? siteConfig.GET_LEAD_SUBMISSION_TREND_DATA_ADMIN_DASHBOARD : siteConfig.GET_LEAD_SUBMISSION_TREND_DATA_DASHBOARD;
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
      err.response?.data?.message || 'Failed to fetch lead submission trend data',
    );
  }
});

const leadSubmissionTrendDataSlice = createSlice({
  name: 'leadSubmissionTrendData',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearleadSubmissionTrendData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLeadSubmissionTrendData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getLeadSubmissionTrendData.fulfilled,
        (state, action: PayloadAction<LeadSubmissionTrendData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getLeadSubmissionTrendData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearleadSubmissionTrendData } = leadSubmissionTrendDataSlice.actions;
export default leadSubmissionTrendDataSlice.reducer;
