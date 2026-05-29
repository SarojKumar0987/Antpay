import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface DeleteProductSubCatState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: DeleteProductSubCatState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const deleteProductSubCategory: any = createAsyncThunk<
  string, // on success, return message (assumed)
  number, // sub_cat_id as input
  { rejectValue: string }
>('lead/deleteProductSubCategory', async (sub_cat_id, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(`${siteConfig.DELETE_PRODUCT_SUB_CATEGORIES}/${sub_cat_id}`);

    if (response.status === 200) {
      return response.data.message; // success message
    } else {
      return rejectWithValue(response.data.message || 'Failed to delete sub category');
    }
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.error || 'Something went wrong!',
    );
  }
});

const deleteSubProductCategorySlice = createSlice({
  name: 'deleteProductSubCategory',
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
      .addCase(deleteProductSubCategory.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(deleteProductSubCategory.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(deleteProductSubCategory.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteStatus } = deleteSubProductCategorySlice.actions;
export default deleteSubProductCategorySlice.reducer;
