import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface Product {
  product_category: number;
  sub_category: number;
  product: number;
  portal_url: string;
  portal_username: string;
  portal_password: string;
}

interface ProductUrlPayload {
  user_id: number;
  products: Product[];
}

interface ProductUrlState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

const initialState: ProductUrlState = {
  loading: false,
  success: false,
  error: null,
};

export const storeProductUrls:any = createAsyncThunk(
  'productUrl/storeProductUrls',
  async (payload: ProductUrlPayload, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        `${siteConfig.STORE_PRODUCT_URLS}`,
        payload,
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to store product URLs',
      );
    }
  },
);

const productUrlSlice = createSlice({
  name: 'productUrl',
  initialState,
  reducers: {
    resetProductUrlState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(storeProductUrls.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(storeProductUrls.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(storeProductUrls.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetProductUrlState } = productUrlSlice.actions;

export default productUrlSlice.reducer;
