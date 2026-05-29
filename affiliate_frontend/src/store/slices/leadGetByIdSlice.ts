// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';

interface LeadData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface LeadState {
  data: LeadData | null;
  loading: boolean;
  error: string | null;
}

const initialState: LeadState = {
  data: null,
  loading: false,
  error: null,
};

// ✅ Async thunk to fetch lead by ID
export const leadGetById: any = createAsyncThunk<
  LeadData,
  string,
  { rejectValue: string }
>('lead/leadGetById', async (lead_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.GET_LEAD_SINGLEINDEX}/${lead_id}`);
    if (response.data.status) {
      return response?.data?.data?.lead;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch lead data',
    );
  }
});

const leadSlice = createSlice({
  name: 'lead',
  initialState,
  reducers: {
    // ✅ Optional: Clear data manually
    clearLeadData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(leadGetById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        leadGetById.fulfilled,
        (state, action: PayloadAction<LeadData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(leadGetById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearLeadData } = leadSlice.actions;
export default leadSlice.reducer;
