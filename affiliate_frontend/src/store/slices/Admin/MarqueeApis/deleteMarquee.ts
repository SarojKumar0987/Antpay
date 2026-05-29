// deleteMarqueeSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface DeleteMarqueeState {
  success: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: DeleteMarqueeState = {
  success: false,
  loading: false,
  error: null,
};

export const deleteMarquee: any = createAsyncThunk(
  'marquee/deleteMarquee',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await authApi.delete(`${siteConfig.DELETE_MARQUEE}/${id}`);

      if (response?.status === 200 || response?.status === 201) {
        return true;
      } else {
        return rejectWithValue(response.data.message || 'Failed to delete marquee');
      }
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Something went wrong');
    }
  }
);

const deleteMarqueeSlice = createSlice({
  name: 'deleteMarquee',
  initialState,
  reducers: {
    clearDeleteMarquee: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteMarquee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteMarquee.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(deleteMarquee.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearDeleteMarquee } = deleteMarqueeSlice.actions;
export default deleteMarqueeSlice.reducer;
