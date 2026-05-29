// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface SubCategoryData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface SubCategoryByIdState {
  data: SubCategoryData | null;
  loading: boolean;
  error: string | null;
}

const initialState: SubCategoryByIdState = {
  data: null,
  loading: false,
  error: null,
};

// ✅ Async thunk to fetch lead by ID
export const getSubCategoryById: any = createAsyncThunk<
  SubCategoryData,
  string,
  { rejectValue: string }
>('admin/getSubCategoryById', async (sub_category_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(
      `${siteConfig.PRODUCT_SUB_CATEGORIES_BY_ID}/${sub_category_id}`,
    );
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

const subCategorySlice = createSlice({
  name: 'SUbCategory',
  initialState,
  reducers: {
    // ✅ Optional: Clear data manually
    clearSubCategoryData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSubCategoryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getSubCategoryById.fulfilled,
        (state, action: PayloadAction<SubCategoryData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getSubCategoryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearSubCategoryData } = subCategorySlice.actions;
export default subCategorySlice.reducer;
