import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';

interface CategoryAllocation {
  id: number;
  name: string;
  // Add other fields as per your API response
}

interface CategoryAllocationState {
  categories: CategoryAllocation[];
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  start_date?: string;
  end_date?: string;
  buddy_type?: string;
  search? : string
}

const initialState: CategoryAllocationState = {
  categories: [],
  loading: false,
  error: null,
};

export const getAllCategoryAllocations: any = createAsyncThunk<
  CategoryAllocation[],
  Params | undefined,
  { rejectValue: string }
>('categoryAllocation/getAll', async (params, { rejectWithValue }) => {
  try {
    let url = '/api/admin/category-allocations';
    const queryParams = new URLSearchParams();

    if (params?.currentPage)
      queryParams.append('page', params.currentPage.toString());
    if (params?.pageSize)
      queryParams.append('per_page', params.pageSize.toString());
    if (params?.start_date) queryParams.append('start_date', params.start_date);
    if (params?.end_date) queryParams.append('end_date', params.end_date);
    if (params?.buddy_type) queryParams.append('buddy_type', params.buddy_type);
    if (params?.search) queryParams.append('search', params.search);

    if ([...queryParams].length > 0) {
      url += `?${queryParams.toString()}`;
    }

    const response = await authApi.get(url);
    if (response.status === 200) {
      return response?.data?.data;
    } else {
      return rejectWithValue(
        response.data.message || 'Failed to fetch categories',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const categoryAllocationSlice = createSlice({
  name: 'categoryAllocation',
  initialState,
  reducers: {
    clearCategoryAllocations: (state) => {
      state.categories = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllCategoryAllocations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllCategoryAllocations.fulfilled,
        (state, action: PayloadAction<CategoryAllocation[]>) => {
          state.loading = false;
          state.categories = action.payload;
        },
      )
      .addCase(
        getAllCategoryAllocations.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearCategoryAllocations } = categoryAllocationSlice.actions;
export default categoryAllocationSlice.reducer;
