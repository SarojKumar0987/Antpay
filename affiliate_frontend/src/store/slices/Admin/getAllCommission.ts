// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface AllCommissionData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface AllCommissionState {
  data: AllCommissionData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  product_sub_category?: string;
  product_category?: string;
  commission_type?: string;
  start_date?: string;
  end_date?: string;
  search?: string;
}

const initialState: AllCommissionState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch commission
export const getAllCommissionData: any = createAsyncThunk<
  AllCommissionState,
  Params | undefined,
  { rejectValue: string }
>('admin/getAllCommissionData', async (params, { rejectWithValue }) => {
  try {
    const isAdmin = getIsAdmin();
    let url = isAdmin
      ? siteConfig.GET_PRODUCT_COMMISSION_DETAILS
      : siteConfig.GET_PRODUCT_COMMISSION_DETAILS_USER;

    if (params?.currentPage && params?.pageSize) {
      url += `?page=${params.currentPage}&per_page=${params.pageSize}`;
    }
    const paramsObj: any = {};

    if (params?.commission_type) {
      paramsObj.commission_type = params.commission_type;
    }
    if (params?.product_category) {
      paramsObj.product_category = params.product_category;
    }
    if (params?.product_sub_category) {
      paramsObj.product_sub_category = params.product_sub_category;
    }
    if (params?.search) {
      paramsObj.search = params.search;
    }
    if (params?.start_date && params?.end_date) {
      paramsObj.start_date = params.start_date;
      paramsObj.end_date = params.end_date;
    }

    const response = await authApi.get(url, { params: paramsObj });
    if (response.status === 200) {
      // toast.success(response?.data?.message);
      return response?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch lead data',
    );
  }
});

const allCommissionDataSlice = createSlice({
  name: 'allCommission',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearAllCommissionData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllCommissionData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllCommissionData.fulfilled,
        (state, action: PayloadAction<AllCommissionData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getAllCommissionData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearAllCommissionData } = allCommissionDataSlice.actions;
export default allCommissionDataSlice.reducer;
