import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';

interface BankDetails {
  id: string;
  bank_name: string;
  ifsc: string;
  account_number: string;
  is_verified?: string; // optional because update may not return it
}

interface UpdateBankPayload {
  id: string;
  data: {
    bank_name: string;
    ifsc: string;
    account_number: string;
  };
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

// 🔄 Update Bank Details Thunk
export const updateBankDetails:any = createAsyncThunk<
  BankDetails,
  UpdateBankPayload,
  { rejectValue: string }
>('bank/updateBankDetails', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      `/api/user/update-bankaccounts/${id}`,
      data,
    );
    if (response.data.status) {
      toast.success('Bank details updated successfully');
      return response.data.data;
    } else {
      return rejectWithValue(
        response.data.message || 'Failed to update bank details',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

// 🧩 Slice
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
      .addCase(updateBankDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        updateBankDetails.fulfilled,
        (state, action: PayloadAction<BankDetails>) => {
          state.loading = false;
          state.bankDetails = action.payload; // update with new data
        },
      )
      .addCase(updateBankDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { clearBankDetails } = bankSlice.actions;
export default bankSlice.reducer;
