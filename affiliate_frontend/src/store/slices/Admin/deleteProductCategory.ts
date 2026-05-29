import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface DeleteProductCategoryState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: DeleteProductCategoryState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const deleteProductCategory: any = createAsyncThunk<
  string, // on success, return message (assumed)
  number, // cat_id as input
  { rejectValue: string }
>('lead/deleteProductCategory', async (cat_id, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(`${siteConfig.DELETE_PRODUCT_CATEGORY}/${cat_id}`);

    if (response.status === 200) {
      return response.data.message; // success message
    } else {
      return rejectWithValue(response.data.error || 'Failed to delete Category');
    }
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.error   || 'Something went wrong!',
    );
  }
});

const deleteProductCategorySlice = createSlice({
  name: 'deleteProductCategory',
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
      .addCase(deleteProductCategory.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(deleteProductCategory.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(deleteProductCategory.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteStatus } = deleteProductCategorySlice.actions;
export default deleteProductCategorySlice.reducer;
