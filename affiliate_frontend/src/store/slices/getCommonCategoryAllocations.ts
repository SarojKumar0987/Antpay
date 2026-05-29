import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../src/pages/Authentication/api';
import siteConfig from '../../../src/util/siteConfig';

interface CategoryAllocation {
  id: number;
  user_id: number;
  allocated_product_categories: number[];
  remarks: string;
  assigned_by: number;
  created_at: string;
  updated_at: string;
}

interface CommonCategoryAllocationState {
  allocation: CategoryAllocation | null;
  loading: boolean;
  error: string | null;
}

const initialState: CommonCategoryAllocationState = {
  allocation: null,
  loading: false,
  error: null,
};

export const getCommonCategoryAllocationById: any = createAsyncThunk<
  CategoryAllocation,
  number,
  { rejectValue: string }
>('categoryAllocationCommon/getById', async (id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(
      `${siteConfig.GET_USER_CATEGORY_ALLOCATIONS}/${id}`,
    );
    if (response.data?.data) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'No data found');
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const commonCategoryAllocationByIdSlice = createSlice({
  name: 'commonCategoryAllocationById',
  initialState,
  reducers: {
    clearCommonCategoryAllocation: (state) => {
      state.allocation = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCommonCategoryAllocationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getCommonCategoryAllocationById.fulfilled,
        (state, action: PayloadAction<CategoryAllocation>) => {
          state.loading = false;
          state.allocation = action.payload;
        },
      )
      .addCase(getCommonCategoryAllocationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Error fetching allocation';
      });
  },
});

export const { clearCommonCategoryAllocation } =
  commonCategoryAllocationByIdSlice.actions;
export default commonCategoryAllocationByIdSlice.reducer;
