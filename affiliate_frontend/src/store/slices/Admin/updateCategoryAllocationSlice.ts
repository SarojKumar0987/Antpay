import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { authApi } from '../../../pages/Authentication/api';

// Update existing allocation
export const updateCategoryAllocation: any = createAsyncThunk(
  'updateCategoryAllocation/update',
  async (
    payload: {
      id: number; // for URL param
      user_id: number;
      allocated_product_categories: number[];
      remarks: string;
    },
    thunkAPI,
  ) => {
    try {
      const response = await authApi.put(
        `/api/admin/update-allocate-category/${payload.id}`,
        {
          user_id: payload.user_id,
          allocated_product_categories: payload.allocated_product_categories,
          remarks: payload.remarks,
        },
      );
      return response.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Failed to update category',
      );
    }
  },
);

const updateCategoryAllocationSlice = createSlice({
  name: 'updateCategoryAllocation',
  initialState: {
    loading: false,
    error: null as string | null,
    data: null as any,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(updateCategoryAllocation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCategoryAllocation.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(updateCategoryAllocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default updateCategoryAllocationSlice.reducer;
