// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface BizBuddyData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface BizBuddyByExState {
  data: BizBuddyData | null;
  loading: boolean;
  error: string | null;
}

const initialState: BizBuddyByExState = {
  data: null,
  loading: false,
  error: null,
};

// ✅ Async thunk to fetch lead by ID
export const getBizBuddyByEx: any = createAsyncThunk<
BizBuddyData,
  string,
  { rejectValue: string }
>('admin/getBizBuddyByEx', async (_, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.GET_BIZ_BUDDY_BY_EXECUTIVE}`);
    if (response.status === 200) {
        // toast.success(response?.data?.message);
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch users data',
    );
  }
});

const bizBuddyByExSlice = createSlice({
  name: 'bizBuddy',
  initialState,
  reducers: {
    // ✅ Optional: Clear data manually
    clearBizBuddyData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBizBuddyByEx.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getBizBuddyByEx.fulfilled,
        (state, action: PayloadAction<BizBuddyData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getBizBuddyByEx.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearBizBuddyData } = bizBuddyByExSlice.actions;
export default bizBuddyByExSlice.reducer;
