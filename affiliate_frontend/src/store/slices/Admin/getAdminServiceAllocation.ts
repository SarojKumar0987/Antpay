import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface AdminServiceAllocationItem {
  product_name: string;
  product_category: string;
  sub_category: string;
  application_format: string;
  service_allocation: string;
}

interface AdminServiceAllocationState {
  adminServiceAllocationDetails: AdminServiceAllocationItem[];
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  buddy_type?: number;
  search?: string;
}

const initialState: AdminServiceAllocationState = {
  adminServiceAllocationDetails: [],
  loading: false,
  error: null,
};

export const getAdminServiceAllocationDetails: any = createAsyncThunk<
  AdminServiceAllocationItem[],
  Params | undefined,
  { rejectValue: string }
>(
  'serviceAllocation/getAdminServiceAllocationDetails',
  async (params, { rejectWithValue }) => {
    try {
      let url = siteConfig.GET_ADMIN_SERVICE_ALLOCATION_LIST;
      if (params?.currentPage && params?.pageSize) {
        url += `?page=${params.currentPage}&per_page=${params.pageSize}`;
      }
      const paramsObj: any = {};
      if (params?.buddy_type) {
        paramsObj.buddy_type = params.buddy_type;
      }
      if (params?.search) {
        paramsObj.search = params.search;
      }

      const response = await authApi.get(url, { params: paramsObj });
      return response?.data || [];
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to fetch service allocations'
      );
    }
  }
);

const adminServiceAllocationSlice = createSlice({
  name: 'adminServiceAllocation',
  initialState,
  reducers: {
    clearAdminServiceAllocationDetails: (state) => {
      state.adminServiceAllocationDetails = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAdminServiceAllocationDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAdminServiceAllocationDetails.fulfilled,
        (state, action: PayloadAction<AdminServiceAllocationItem[]>) => {
          state.loading = false;
          state.adminServiceAllocationDetails = action.payload;
        }
      )
      .addCase(
        getAdminServiceAllocationDetails.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const { clearAdminServiceAllocationDetails } = adminServiceAllocationSlice.actions;
export default adminServiceAllocationSlice.reducer;
