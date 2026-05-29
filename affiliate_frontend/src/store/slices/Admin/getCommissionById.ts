// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface CommissionData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface CommissionByIdState {
  data: CommissionData | null;
  loading: boolean;
  error: string | null;
}

const initialState: CommissionByIdState = {
  data: null,
  loading: false,
  error: null,
};

// ✅ Async thunk to fetch lead by ID
export const getCommissionById: any = createAsyncThunk<
CommissionData,
  string,
  { rejectValue: string }
>('admin/getCommissionById', async (commission_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.GET_PRODUCT_COMMISSION_DETAILS_BY_ID}/${commission_id}`);
    if (response.status === 200) {
        // toast.success(response?.data?.message);
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch lead data',
    );
  }
});

const commissionSlice = createSlice({
  name: 'commission',
  initialState,
  reducers: {
    // ✅ Optional: Clear data manually
    clearCommissionData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCommissionById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getCommissionById.fulfilled,
        (state, action: PayloadAction<CommissionData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getCommissionById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearCommissionData } = commissionSlice.actions;
export default commissionSlice.reducer;
