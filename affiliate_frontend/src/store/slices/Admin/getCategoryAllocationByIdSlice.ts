import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface CategoryAllocation {
  id: number;
  user_id: number;
  allocated_product_categories: number[];
  remarks: string;
  assigned_by: number;
  created_at: string;
  updated_at: string;
}

interface CategoryAllocationState {
  allocation: CategoryAllocation | null;
  loading: boolean;
  error: string | null;
}

const initialState: CategoryAllocationState = {
  allocation: null,
  loading: false,
  error: null,
};

// Thunk to fetch allocation by ID
export const getCategoryAllocationById: any = createAsyncThunk<
  CategoryAllocation,
  number
>(
  'admin/getCategoryAllocationById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await authApi.get(`${siteConfig.GET_CATEGORY_ALLOCATION}/${id}`);
      if (response.data?.data) {
        return response.data.data;
      } else {
        return rejectWithValue(response.data.message || 'Failed to fetch data');
      }
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Something went wrong');
    }
  },
);

const getCategoryAllocationSlice = createSlice({
  name: 'categoryAllocation',
  initialState,
  reducers: {
    clearCategoryAllocationById: (state) => {
      state.allocation = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCategoryAllocationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getCategoryAllocationById.fulfilled,
        (state, action: PayloadAction<CategoryAllocation>) => {
          state.loading = false;
          state.allocation = action.payload;
        }
      )
      .addCase(
        getCategoryAllocationById.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const { clearCategoryAllocationById } = getCategoryAllocationSlice.actions;
export default getCategoryAllocationSlice.reducer;