import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../src/pages/Authentication/api';
import siteConfig from '../../../src/util/siteConfig';

interface LeadTransaction {
  id: string;
  amount: string;
  transaction_number: string;
  product_by: string;
  user_by: string;
  created_at: string;
  // Add more fields if needed based on API response
}

interface LeadTransactionState {
  transactions: {
    data: LeadTransaction[];
    meta?: {
      last_page: number;
      [key: string]: any;
    };
  } | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  start_date?: string;
  end_date?: string;
  currentPage?: number;
  pageSize?: number;
  appliedfor?: string;
  eligibility_status: string;
  lead_status: string;
  application_status: string;
  search?: string;
}

const initialState: LeadTransactionState = {
  transactions: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch lead transactions
export const getAllLeadTransactions: any = createAsyncThunk<
  LeadTransactionState['transactions'],
  Params | undefined,
  { rejectValue: string }
>(
  'leadTransactions/getAllLeadTransactions',
  async (params, { rejectWithValue }) => {
    try {
      const isAdmin = getIsAdmin();
      let url = isAdmin
        ? siteConfig.GET_ALL_LEAD_TXNS_ADMIN
        : siteConfig.GET_ALL_LEAD_TXNS_USER;
      const paramsObj: any = {};

      if (params?.search) {
        paramsObj.search = params.search;
      }
      if (params?.eligibility_status) {
        paramsObj.eligibility_status = params.eligibility_status;
      }
      if (params?.currentPage) {
        paramsObj.page = params.currentPage;
      }
      if (params?.pageSize) {
        paramsObj.per_page = params.pageSize;
      }
      if (params?.appliedfor) {
        paramsObj.applied_for = params.appliedfor;
      }

      if (params?.lead_status) {
        paramsObj.lead_status = params.lead_status;
      }

      if (params?.application_status) {
        paramsObj.application_status = params.application_status;
      }
      if (params?.start_date && params?.end_date) {
        paramsObj.start_date = params.start_date;
        paramsObj.end_date = params.end_date;
      }
      const response = await authApi.get(
        url,{ params: paramsObj },
      );

      if (response?.data?.status) {
        return response;
      } else {
        return rejectWithValue(
          response.data.message || 'Failed to fetch lead transactions',
        );
      }
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong',
      );
    }
  },
);

const leadTransactionsSlice = createSlice({
  name: 'leadTransactions',
  initialState,
  reducers: {
    clearLeadTransactions: (state) => {
      state.transactions = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllLeadTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllLeadTransactions.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.transactions = action.payload;
        },
      )
      .addCase(
        getAllLeadTransactions.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearLeadTransactions } = leadTransactionsSlice.actions;
export default leadTransactionsSlice.reducer;
