// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface CategoryData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface CategoryByIdState {
  data: CategoryData | null;
  loading: boolean;
  error: string | null;
}

const initialState: CategoryByIdState = {
  data: null,
  loading: false,
  error: null,
};

// ✅ Async thunk to fetch lead by ID
export const getCategoryById: any = createAsyncThunk<
  CategoryData,
  string,
  { rejectValue: string }
>('admin/getCategoryById', async (category_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.PRODUCT_CATEGORIES_BY_ID}/${category_id}`);
    if (response.data?.message === "Category fetched successfully.") {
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

const categorySlice = createSlice({
  name: 'category',
  initialState,
  reducers: {
    // ✅ Optional: Clear data manually
    clearCategoryData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCategoryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getCategoryById.fulfilled,
        (state, action: PayloadAction<CategoryData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getCategoryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearCategoryData } = categorySlice.actions;
export default categorySlice.reducer;
