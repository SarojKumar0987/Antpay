import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';

interface BankAccountPayload {
  account_number: string;
  ifsc: string;
  bank_name: string;
  // aur fields bhi ho sakte hain
}

interface BankAccountState {
  successMessage: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: BankAccountState = {
  successMessage: null,
  loading: false,
  error: null,
};

export const postBankAccount: any = createAsyncThunk<
  string, // success message
  BankAccountPayload,
  { rejectValue: string }
>('user/postBankAccount', async (bankDetails, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      '/api/user/create-bankaccounts',
      bankDetails,
    );
    if (response.data.status) {
      // toast.success(response.data.message || 'Bank account added successfully');
      toast.success('Bank account added successfully');
      return response.data.message || 'Bank account added successfully';
    } else {
      toast.error(response.data.message || 'Failed to add bank account');
      return rejectWithValue(
        response.data.message || 'Failed to add bank account',
      );
    }
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Something went wrong');
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const bankAccountSlice = createSlice({
  name: 'bankAccount',
  initialState,
  reducers: {
    clearBankAccountState: (state) => {
      state.successMessage = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(postBankAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        postBankAccount.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.successMessage = action.payload;
        },
      )
      .addCase(
        postBankAccount.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearBankAccountState } = bankAccountSlice.actions;
export default bankAccountSlice.reducer;
