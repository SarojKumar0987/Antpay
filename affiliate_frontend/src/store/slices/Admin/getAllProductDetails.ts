import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface ProductDetails {
  product_category_id: string;
  product_sub_category_id: string;
  category_code: string;
  application_format: string;
  product_name: string;
  user_id: string;
  password: string;
  client_name: string;
  phone: string;
  email: string;
  pan_no: string;
  employment_status: string;
  company_name: string;
  salary: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  sub_category: string;
  sub_category_code: string;
  Credit_score_required: string;
  has_child_product: string;
  status: string;
}

interface ProductDetailsState {
  productDetails: ProductDetails | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  application_format?: [form: string, url: string];
  status?: [active: string, inactive: string];
  start_date?: string;
  end_date?: string;
  search?: string
}

const initialState: ProductDetailsState = {
  productDetails: null,
  loading: false,
  error: null,
};

export const getProductDetails: any = createAsyncThunk<
  ProductDetails,
  Params | undefined,
  { rejectValue: string }
>('admin/getProductDetails', async (params, { rejectWithValue }) => {
  try {
    let url = siteConfig.GET_PRODUCT_DETAILS;
    const paramsObj: any = {};
    if (params?.currentPage && params?.pageSize) {
      paramsObj.page = params.currentPage;
      paramsObj.per_page = params.pageSize;
    }
    if (params?.application_format) {
      paramsObj.application_format = params.application_format
    }
    if (params?.status) {
      paramsObj.status = params.status
    }
    if (params?.start_date && params?.end_date) {
      paramsObj.start_date = params.start_date;
      paramsObj.end_date = params.end_date;
    }
    if (params?.search) {
      paramsObj.search = params.search;
    }
    const response = await authApi.get(url,{params:paramsObj});
    return response?.data?.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const productSlice = createSlice({
  name: 'productDetails',
  initialState,
  reducers: {
    clearProductDetails: (state) => {
      state.productDetails = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProductDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getProductDetails.fulfilled,
        (state, action: PayloadAction<ProductDetails>) => {
          state.loading = false;
          state.productDetails = action.payload;
        },
      )
      .addCase(
        getProductDetails.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearProductDetails } = productSlice.actions;
export default productSlice.reducer;
