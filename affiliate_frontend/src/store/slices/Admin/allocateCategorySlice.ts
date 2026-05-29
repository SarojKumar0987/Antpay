import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';
import toast from 'react-hot-toast';

interface AllocateCategoryPayload {
  user_id: string;
  allocated_product_categories: number[];
  remarks: string;
}

interface AllocateCategoryState {
  success: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AllocateCategoryState = {
  success: false,
  loading: false,
  error: null,
};

// Async thunk
export const allocateCategory: any = createAsyncThunk<
  any,
  AllocateCategoryPayload
>('admin/allocateCategory', async (payload, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      `${siteConfig.ALLOCATE_CATEGORY}`,
      payload,
    );
    if (response.data.status === true) {
      return response.data.message;
    } else {
      toast.error(response.data.message);
      return rejectWithValue(response.data.message || 'Allocation failed');
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const allocateCategorySlice = createSlice({
  name: 'allocateCategory',
  initialState,
  reducers: {
    resetAllocateCategory: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(allocateCategory.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(allocateCategory.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(
        allocateCategory.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
          state.success = false;
        },
      );
  },
});

export const { resetAllocateCategory } = allocateCategorySlice.actions;
export default allocateCategorySlice.reducer;
