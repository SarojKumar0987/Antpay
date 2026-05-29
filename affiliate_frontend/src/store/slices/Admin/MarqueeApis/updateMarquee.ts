// updateMarqueeSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface UpdateMarqueePayload {
  id: string;
  message: string;
  is_active: boolean;
}

interface UpdateMarqueeState {
  success: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: UpdateMarqueeState = {
  success: false,
  loading: false,
  error: null,
};

export const updateMarquee: any = createAsyncThunk(
  'marquee/updateMarquee',
  async (payload: UpdateMarqueePayload, { rejectWithValue }) => {
    try {
      const response = await authApi.put(`${siteConfig.UPDATE_MARQUEE}/${payload.id}`, payload);

      if (response?.status === 200 || response?.status === 201) {
        console.log("response", response);
        return true;
      } else {
        return rejectWithValue(response.data.message || 'Failed to update marquee');
      }
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Something went wrong');
    }
  }
);

const updateMarqueeSlice = createSlice({
  name: 'updateMarquee',
  initialState,
  reducers: {
    clearUpdateMarquee: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateMarquee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMarquee.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(updateMarquee.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearUpdateMarquee } = updateMarqueeSlice.actions;
export default updateMarqueeSlice.reducer;
