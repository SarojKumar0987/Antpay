import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface LeadTransactionData {
  [key: string]: any;
}

interface LeadTransactionState {
  data: LeadTransactionData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  start_date?: string;
  end_date?: string;
  application_status?: string;
  transaction_status?: string;
  city?: string;
  state?: string;
  search?: string;
}

const initialState: LeadTransactionState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

export const getLeadTransaction: any = createAsyncThunk<
  LeadTransactionData,
  Params | undefined,
  { rejectValue: string }
>('admin/getLeadTransaction', async (params, { rejectWithValue }) => {
  try {
    const isAdmin = getIsAdmin();
    let url = isAdmin
      ? siteConfig.GET_ADMIN_LEAD_TRANSACTION
      : siteConfig.GET_USER_LEAD_TRANSACTION;
    const queryParams = new URLSearchParams();

    if (params?.currentPage)
      queryParams.append('page', params.currentPage.toString());
    if (params?.pageSize)
      queryParams.append('per_page', params.pageSize.toString());
    if (params?.start_date) queryParams.append('start_date', params.start_date);
    if (params?.end_date) queryParams.append('end_date', params.end_date);
    if (params?.application_status)
      queryParams.append('application_status', params.application_status);
    if (params?.transaction_status)
      queryParams.append('transaction_status', params.transaction_status);
    if (params?.city) queryParams.append('city', params.city);
    if (params?.state) queryParams.append('state', params.state);
    if (params?.search) queryParams.append('search', params.search);
    if ([...queryParams].length > 0) {
      url += `?${queryParams.toString()}`;
    }

    const response = await authApi.get(url);
    if (response.status === 200 || response.status === 201) {
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
      return rejectWithValue(
        response.data.message || 'Failed to fetch lead transactions',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch users data',
    );
  }
});

const LeadTransactionSlice = createSlice({
  name: 'bizBuddy',
  initialState,
  reducers: {
    clearLeadTransactionData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLeadTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getLeadTransaction.fulfilled,
        (state, action: PayloadAction<LeadTransactionData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getLeadTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearLeadTransactionData } = LeadTransactionSlice.actions;
export default LeadTransactionSlice.reducer;
