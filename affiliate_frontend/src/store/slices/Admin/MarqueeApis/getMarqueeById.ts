import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface MarqueeItem {
  id: string;
  message: string;
  is_active: boolean;
}

interface MarqueeByIdState {
  marquee: MarqueeItem | null;
  loading: boolean;
  error: string | null;
}

const initialState: MarqueeByIdState = {
  marquee: null,
  loading: false,
  error: null,
};

export const getMarqueeById: any = createAsyncThunk<MarqueeItem, string>(
  'marquee/getMarqueeById',
  async (id, { rejectWithValue }) => {
    try {
      const url = `${siteConfig.GET_MARQUEE_BY_ID}/${id}`;
      const response = await authApi.get(url);

      if (response.data.status) {
        return response.data.data;
      } else {
        return rejectWithValue(response.data.message || 'Failed to fetch marquee');
      }
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Something went wrong');
    }
  }
);

const getMarqueeByIdSlice = createSlice({
  name: 'marqueeById',
  initialState,
  reducers: {
    clearMarqueeById: (state) => {
      state.marquee = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMarqueeById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMarqueeById.fulfilled, (state, action: PayloadAction<MarqueeItem>) => {
        state.loading = false;
        state.marquee = action.payload;
      })
      .addCase(getMarqueeById.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearMarqueeById } = getMarqueeByIdSlice.actions;
export default getMarqueeByIdSlice.reducer;
