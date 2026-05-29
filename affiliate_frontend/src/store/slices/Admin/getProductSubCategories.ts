import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface ProductSubCategoriesDetails {
  product_category_id: string;
  sub_category: string;
  sub_category_code: string;
  Credit_score_required: string;
  has_child_product: string;
  status: string;
}

interface ProductSubCategoriesState {
  productSubCategoriesDetails: ProductSubCategoriesDetails | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  credit_score_required?: ['not_required', 'required'];
  status?: ['active', 'inactive'];
  startDate?: string;
  endDate?: string;
  search?: string
  category?: string;
  sub_category?: string;
}

const initialState: ProductSubCategoriesState = {
  productSubCategoriesDetails: null,
  loading: false,
  error: null,
};

export const getProductSubCategoriesDetails: any = createAsyncThunk<
  ProductSubCategoriesDetails,
  Params | undefined,
  { rejectValue: string }
>(
  'admin/getProductSubCategoriesDetails',
  async (params, { rejectWithValue }) => {
    try {
      let url = siteConfig.PRODUCT_SUB_CATEGORIES;
      const paramsObj: any = {};
      if (params?.currentPage) {
        paramsObj.page = params.currentPage;
      }
      if (params?.pageSize) {
        paramsObj.per_page = params.pageSize;
      }
      if (params?.credit_score_required) {
        paramsObj.credit_score_required = params.credit_score_required;
      }
      if (params?.status) {
        paramsObj.status = params.status;
      }
      if (params?.search) {
        paramsObj.search = params.search;
      }
      if (params?.startDate && params?.endDate) {
        paramsObj.search = params.search;
      }
      if(params?.category){
        paramsObj.product_category = params.category;
      }
      if(params?.sub_category){
        paramsObj.sub_category = params.sub_category;
      }

      if (params?.startDate && params?.endDate) {
        paramsObj.start_date = params.startDate;
        paramsObj.end_date = params.endDate;
      }
      
      const response = await authApi.get(url,{params:paramsObj});
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong',
      );
    }
  },
);

const productSubCategoriesSlice = createSlice({
  name: 'productCategories',
  initialState,
  reducers: {
    clearProductSubCategoriesDetails: (state) => {
      state.productSubCategoriesDetails = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProductSubCategoriesDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getProductSubCategoriesDetails.fulfilled,
        (state, action: PayloadAction<ProductSubCategoriesDetails>) => {
          state.loading = false;
          state.productSubCategoriesDetails = action.payload;
        },
      )
      .addCase(
        getProductSubCategoriesDetails.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearProductSubCategoriesDetails } =
  productSubCategoriesSlice.actions;
export default productSubCategoriesSlice.reducer;
