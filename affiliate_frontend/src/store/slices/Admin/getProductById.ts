// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface ProductData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface ProductByIdState {
  data: ProductData | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProductByIdState = {
  data: null,
  loading: false,
  error: null,
};

// ✅ Async thunk to fetch lead by ID
export const getProductById: any = createAsyncThunk<
ProductData,
  string,
  { rejectValue: string }
>('admin/getProductById', async (product_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.GET_PRODUCT_DETAILS_BY_ID}/${product_id}`);
    if (response.status === 200) {
        // toast.success(response?.data?.message);
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch lead data',
    );
  }
});

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    // ✅ Optional: Clear data manually
    clearProductData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getProductById.fulfilled,
        (state, action: PayloadAction<ProductData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearProductData } = productSlice.actions;
export default productSlice.reducer;
