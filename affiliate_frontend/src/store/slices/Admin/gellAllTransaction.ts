// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface AllTransactionData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface PaginatedTransactionData {
  data: AllTransactionData[];
  total: number;
  currentPage: number;
  pageSize: number;
  // add more fields if your API returns them
}

interface AllTransactionState {
  data: PaginatedTransactionData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  transaction_type?: [1, 2, 3, 4, 5];
  transaction_nature?: [1, 2];
  search?:string
}

const initialState: AllTransactionState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch paginated transactions
export const getAllTransactionData: any = createAsyncThunk<
  PaginatedTransactionData,
  Params | undefined,
  { rejectValue: string }
>('admin/getAllTransactionData', async (params, { rejectWithValue }) => {
  try {
    const isAdmin = getIsAdmin();
    let url = isAdmin ? siteConfig.GET_ALL_TRANSACTION : siteConfig.GET_ALL_USER_TRANSACTION;
    if (params?.currentPage && params?.pageSize) {
      url += `?page=${params.currentPage}&per_page=${params.pageSize}`;
    }
     const paramsObj: any = {};
    if (params?.transaction_type) {
      paramsObj.txn_type = params.transaction_type;
    }
    if (params?.transaction_nature) {
      paramsObj.transaction_nature = params.transaction_nature;
    }
    if (params?.search && params?.search) {
      paramsObj.search = params.search;
    }

    const response = await authApi.get(url, { params: paramsObj });
    if (response.status === 200) {
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
      return rejectWithValue(response?.data?.message || 'Failed to fetch transaction data');
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch transaction data',
    );
  }
});

const allTransactionDataSlice = createSlice({
  name: 'allTransaction',
  initialState,
  reducers: {
    clearAllTransactionData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllTransactionData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllTransactionData.fulfilled,
        (state, action: PayloadAction<PaginatedTransactionData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getAllTransactionData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearAllTransactionData } = allTransactionDataSlice.actions;
export default allTransactionDataSlice.reducer;
