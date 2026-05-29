import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface UserBankDetails {
  // define proper type if known
  [key: string]: any;
}

interface UserBankDetailsState {
  data: UserBankDetails | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserBankDetailsState = {
  data: null,
  loading: false,
  error: null,
};

// Async thunk
export const getUserBankDetails: any = createAsyncThunk<
  UserBankDetails,
  { page: number; per_page: number; txn_type?: string, start_date?: string; end_date?: string,search?:string },
  { rejectValue: string }
>('admin/getUserBankDetails', async (params, { rejectWithValue }) => {
  try {
    const { page, per_page, txn_type, start_date, end_date,search } = params;
    const response = await authApi.get(`${siteConfig.GET_ADMIN_USER_BANK_DETAILS}`, {
      params: { page, per_page, txn_type, start_date, end_date,search },
    });

    if (response.status === 200) {
      // toast.success(response?.data?.message || 'User Bank Details fetched');
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message || 'Failed to fetch bank details');
      return rejectWithValue(response?.data?.message || 'Fetch failed');
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch user bank details',
    );
  }
});

const userBankDetailsSlice = createSlice({
  name: 'userBankDetails',
  initialState,
  reducers: {
    clearUserBankDetails(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserBankDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getUserBankDetails.fulfilled,
        (state, action: PayloadAction<UserBankDetails>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getUserBankDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearUserBankDetails } = userBankDetailsSlice.actions;
export default userBankDetailsSlice.reducer;