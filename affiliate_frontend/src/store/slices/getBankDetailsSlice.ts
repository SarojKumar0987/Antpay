import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';

interface BankDetails {
  id: string;
  bank_name: string;
  ifsc: string;
  account_number: string;
  is_verified: string;
}

interface BankState {
  bankDetails: BankDetails | null;
  loading: boolean;
  error: string | null;
}

const initialState: BankState = {
  bankDetails: null,
  loading: false,
  error: null,
};

export const getBankDetails: any = createAsyncThunk<
  BankDetails,
  void,
  { rejectValue: string }
>('bank/getBankDetails', async (_, { rejectWithValue }) => {
  try {
    const response = await authApi.get('/api/user/bank-single');
    if (response.data.status) {
      // toast.success(response.data.message);
      return response.data.data;
    } else {
      toast.error(response.data.message);
      return rejectWithValue(
        response.data.message || 'Failed to fetch bank details',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const bankSlice = createSlice({
  name: 'bank',
  initialState,
  reducers: {
    clearBankDetails: (state) => {
      state.bankDetails = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBankDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getBankDetails.fulfilled,
        (state, action: PayloadAction<BankDetails>) => {
          state.loading = false;
          state.bankDetails = action.payload;
        },
      )
      .addCase(getBankDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { clearBankDetails } = bankSlice.actions;
export default bankSlice.reducer;
