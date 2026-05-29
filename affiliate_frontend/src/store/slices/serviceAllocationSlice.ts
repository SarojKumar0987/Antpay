import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import siteConfig from '../../util/siteConfig';

interface ServiceAllocationItem {
  product_name: string;
  product_category: string;
  sub_category: string;
  application_format: string;
  service_allocation: string;
}

interface ServiceAllocationState {
  serviceAllocationDetails: ServiceAllocationItem[];
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  product_category?: string;
  product_sub_category?: string;
  application_format?: string;
  service_allocation?: string;
  start_date?: string;
  end_date?: string;
  search?: string;
}

const initialState: ServiceAllocationState = {
  serviceAllocationDetails: [],
  loading: false,
  error: null,
};

export const getServiceAllocationDetails: any = createAsyncThunk<
  ServiceAllocationItem[],
  Params | undefined,
  { rejectValue: string }
>(
  'serviceAllocation/getServiceAllocationDetails',
  async (params, { rejectWithValue }) => {
    try {
      let url = siteConfig.GET_SERVICE_ALLOCATION_LIST;
      if (params?.currentPage && params?.pageSize) {
        url += `?page=${params.currentPage}&per_page=${params.pageSize}`;
      }
      const paramsObj: any = {};
      if (params?.product_category) {
        paramsObj.product_category = params.product_category;
      }
      if (params?.product_sub_category) {
        paramsObj.product_sub_category = params.product_sub_category;
      }
      if (params?.application_format) {
        paramsObj.application_format = params.application_format;
      }
      if (params?.service_allocation) {
        paramsObj.service_allocation = params.service_allocation;
      }
      if (params?.start_date) {
        paramsObj.start_date = params.start_date;
      }
      if (params?.end_date) {
        paramsObj.end_date = params.end_date;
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

const serviceAllocationSlice = createSlice({
  name: 'serviceAllocation',
  initialState,
  reducers: {
    clearServiceAllocationDetails: (state) => {
      state.serviceAllocationDetails = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getServiceAllocationDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getServiceAllocationDetails.fulfilled,
        (state, action: PayloadAction<ServiceAllocationItem[]>) => {
          state.loading = false;
          state.serviceAllocationDetails = action.payload;
        }
      )
      .addCase(
        getServiceAllocationDetails.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const { clearServiceAllocationDetails } = serviceAllocationSlice.actions;
export default serviceAllocationSlice.reducer;
