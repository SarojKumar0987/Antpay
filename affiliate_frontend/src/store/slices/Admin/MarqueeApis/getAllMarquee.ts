import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';
import { getIsAdmin } from '../../../../util/commonUtilityFunction';

// Single Marquee item
export interface MarqueeItem {
  id: number;
  message: string;
  is_active: number; // API sends 0/1, not boolean
  created_at: string;
  updated_at: string;
}

// Paginated response
export interface MarqueeResponse {
  current_page: number;
  data: MarqueeItem[];
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  next_page_url?: string | null;
  prev_page_url?: string | null;
  // Add other fields (links, path, etc.) if you need them later
}

// Slice state
interface MarqueeState {
  marquees: MarqueeResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: MarqueeState = {
  marquees: null,
  loading: false,
  error: null,
};

interface Params {
  currentPage?: number;
  pageSize?: number;
}

// Async thunk to fetch marquee list
export const getMarqueeList: any = createAsyncThunk<
  MarqueeResponse,
  Params | undefined,
  { rejectValue: string }
>('marquee/getMarqueeList', async (params, { rejectWithValue }) => {
  try {
    const url = getIsAdmin()
      ? `${siteConfig.GET_ALL_MARQUEE}`
      : `${siteConfig.GET_ALL_MARQUEE_USER}`;

    const paramsObj: any = {};
    if (params?.currentPage && params?.pageSize) {
      paramsObj.page = params.currentPage;
      paramsObj.per_page = params.pageSize;
    }

    const response = await authApi.get(url, { params: paramsObj });

    if (response.data.status) {
      return response.data.data as MarqueeResponse; // <-- full object
    } else {
      return rejectWithValue(
        response.data.message || 'Failed to fetch marquee list',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

// Slice
const marqueeSlice = createSlice({
  name: 'marquee',
  initialState,
  reducers: {
    clearMarqueeList: (state) => {
      state.marquees = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMarqueeList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getMarqueeList.fulfilled,
        (state, action: PayloadAction<MarqueeResponse>) => {
          state.loading = false;
          state.marquees = action.payload;
        },
      )
      .addCase(getMarqueeList.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearMarqueeList } = marqueeSlice.actions;
export default marqueeSlice.reducer;
