import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface PostMarqueePayload {
  message: string;
  is_active: boolean;
}

interface PostMarqueeState {
  success: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: PostMarqueeState = {
  success: false,
  loading: false,
  error: null,
};

export const postMarquee: any = createAsyncThunk(
  'marquee/postMarquee',
  async (payload: PostMarqueePayload, { rejectWithValue }) => {
    try {
      const response = await authApi.post(siteConfig.POST_MARQUEE, payload);

      if (response?.status === 200 || response?.status === 201) {
        return true;
      } else {
        return rejectWithValue(response.data.message || 'Failed to create marquee');
      }
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Something went wrong');
    }
  }
);

const postMarqueeSlice = createSlice({
  name: 'postMarquee',
  initialState,
  reducers: {
    clearPostMarquee: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(postMarquee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postMarquee.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(postMarquee.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearPostMarquee } = postMarqueeSlice.actions;
export default postMarqueeSlice.reducer;
