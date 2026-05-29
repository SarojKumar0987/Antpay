import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface TransactionData {
  // define proper type if known
  [key: string]: any;
}

interface TransactionState {
  data: TransactionData | null;
  loading: boolean;
  error: string | null;
}

const initialState: TransactionState = {
  data: null,
  loading: false,
  error: null,
};

// Async thunk
export const getAllTransactions: any = createAsyncThunk<
  TransactionData,
  { page: number; per_page: number; txn_type?: string, start_date?: string; end_date?: string,search?:string },
  { rejectValue: string }
>('admin/getAllTransactions', async (params, { rejectWithValue }) => {
  try {
    const { page, per_page, txn_type, start_date, end_date,search } = params;
    const response = await authApi.get(`${siteConfig.GET_ALL_TRANSACTIONS}`, {
      params: { page, per_page, txn_type, start_date, end_date,search },
    });

    if (response.status === 200) {
      // toast.success(response?.data?.message || 'Transactions fetched');
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message || 'Failed to fetch transactions');
      return rejectWithValue(response?.data?.message || 'Fetch failed');
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch transactions',
    );
  }
});

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    clearAllTransactions(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllTransactions.fulfilled,
        (state, action: PayloadAction<TransactionData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getAllTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearAllTransactions } = transactionSlice.actions;
export default transactionSlice.reducer;