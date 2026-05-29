import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface DeleteProductState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: DeleteProductState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const deleteProduct: any = createAsyncThunk<
  string, // on success, return message (assumed)
  number, // product_id as input
  { rejectValue: string }
>('lead/deleteProduct', async (product_id, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(`${siteConfig.DELETE_PRODUCT_DETAILS}/${product_id}`);

    if (response.status === 200) {
      return response.data.message; // success message
    } else {
      return rejectWithValue(response.data.message || 'Failed to delete product');
    }
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.error || 'Something went wrong!',
    );
  }
});

const deleteProductSlice = createSlice({
  name: 'deleteProduct',
  initialState,
  reducers: {
    resetDeleteStatus: (state) => {
      state.loading = false;
      state.successMessage = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(deleteProduct.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteStatus } = deleteProductSlice.actions;
export default deleteProductSlice.reducer;
