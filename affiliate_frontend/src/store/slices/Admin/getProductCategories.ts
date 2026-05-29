import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface ProductCategory {
  product_category: string;
  product_category_code: string;
  status: any;
  id:number
}

interface ProductCategoryState {
  productCategoriesDetails: ProductCategory[];
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  start_date?: string;
  end_date?: string;
  product_category?: string;
  product_category_code?: string;
  status?: string;
  search? : string
}

const initialState: ProductCategoryState = {
  productCategoriesDetails: [],
  loading: false,
  error: null,
};

export const getProductCategoriesDetails: any = createAsyncThunk<
  ProductCategory[],
  Params | undefined,
  { rejectValue: string }
>('admin/getProductCategoriesDetails', async (params, { rejectWithValue }) => {
  try {
    let url = siteConfig.PRODUCT_CATEGORIES;
    const queryParams = new URLSearchParams();

    if (params?.currentPage)
      queryParams.append('page', params.currentPage.toString());
    if (params?.pageSize)
      queryParams.append('per_page', params.pageSize.toString());
    if (params?.start_date) queryParams.append('start_date', params.start_date);
    if (params?.end_date) queryParams.append('end_date', params.end_date);
    if (params?.product_category)
      queryParams.append('product_category', params.product_category);
    if (params?.product_category_code)
      queryParams.append('product_category_code', params.product_category_code);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.search) queryParams.append('search', params.search);
    

    if ([...queryParams].length > 0) {
      url += `?${queryParams.toString()}`;
    }

    const response = await authApi.get(url);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const productCategoriesSlice = createSlice({
  name: 'productCategories',
  initialState,
  reducers: {
    clearProductCategoriesDetails: (state) => {
      state.productCategoriesDetails = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProductCategoriesDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getProductCategoriesDetails.fulfilled,
        (state, action: PayloadAction<ProductCategory[]>) => {
          state.loading = false;
          state.productCategoriesDetails = action.payload;
        },
      )
      .addCase(
        getProductCategoriesDetails.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearProductCategoriesDetails } = productCategoriesSlice.actions;
export default productCategoriesSlice.reducer;
