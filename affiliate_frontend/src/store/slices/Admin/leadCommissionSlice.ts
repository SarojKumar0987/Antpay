import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface LeadCommissionItem {
  amount: string;
  transaction_number: string;
  product_by: string;
  user_by: string;
  lead: {
    product_category: string;
    product_sub_category: string;
    name: string;
    phone: string;
  };
  wallet_ledger: {
    balance: string;
    created_at: string;
  };
}

interface LeadCommissionState {
  data: LeadCommissionItem[] | null;
  loading: boolean;
  error: string | null;
}

const initialState: LeadCommissionState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Add pagination support here
export const fetchLeadCommissions: any = createAsyncThunk<
  { data: LeadCommissionItem[]; meta?: any },
  { currentPage: number; pageSize: number },
  { rejectValue: string }
>(
  'leadCommission/fetchLeadCommissions',
  async ({ currentPage, pageSize }, { rejectWithValue }) => {
    try {
      const isAdmin = getIsAdmin();
      const url = isAdmin
        ? siteConfig.LEAD_COMMISSION_ADMIN
        : siteConfig.LEAD_COMMISSION_USER;

      const response = await authApi.get(
        `${url}?per_page=${pageSize}&page=${currentPage}`,
      );

      if (response?.data?.status) {
        return response;
      } else {
        return rejectWithValue(response.data.message || 'Failed to fetch data');
      }
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || 'Something went wrong',
      );
    }
  },
);

const leadCommissionSlice = createSlice({
  name: 'leadCommission',
  initialState,
  reducers: {
    clearLeadCommissions: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeadCommissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchLeadCommissions.fulfilled,
        (state, action: PayloadAction<LeadCommissionItem[]>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(
        fetchLeadCommissions.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearLeadCommissions } = leadCommissionSlice.actions;
export default leadCommissionSlice.reducer;
