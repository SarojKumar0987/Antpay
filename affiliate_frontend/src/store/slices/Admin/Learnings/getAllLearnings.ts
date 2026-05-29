import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';
import { getIsAdmin } from '../../../../util/commonUtilityFunction';

interface LearningItem {
  id: string;
  title: string;
  duration: string;
  product_category_name: string;
  file: string;
  created_at: string;
  updated_at: string;
}

export interface LearningResponse {
  current_page: number;
  data: LearningItem[];
  per_page: number;
  total: number;
  last_page: number | string;
  from: number;
  to: number;
  next_page_url?: string | null;
  prev_page_url?: string | null;
  // Add other fields (links, path, etc.) if you need them later
}

interface LearningState {
  videos: LearningResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: LearningState = {
  videos: null,
  loading: false,
  error: null,
};

interface Params {
  currentPage?: number;
  pageSize?: number;
}

// Async thunk to fetch the learning video list
export const getLearningList: any = createAsyncThunk<
  LearningResponse,
  Params | undefined,
  { rejectValue: string }
>('learning/getLearningList', async (params, { rejectWithValue }) => {
  try {
    const url = getIsAdmin()
      ? `${siteConfig.GET_ALL_LEARNINGS_ADMIN}`
      : `${siteConfig.GET_ALL_LEARNINGS_USER}`;

    const paramsObj: any = {};
    if (params?.currentPage && params?.pageSize) {
      paramsObj.page = params.currentPage;
      paramsObj.per_page = params.pageSize;
    };

    const response = await authApi.get(url, { params: paramsObj });
    if (response.data.status) {
      return response.data.data;
    } else {
      return rejectWithValue(
        response.data.message || 'Failed to fetch learning videos',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const learningSlice = createSlice({
  name: 'learning',
  initialState,
  reducers: {
    clearLearningList: (state) => {
      state.videos = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLearningList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getLearningList.fulfilled,
        (state, action: PayloadAction<LearningResponse>) => {
          state.loading = false;
          state.videos = action.payload;
        },
      )
      .addCase(
        getLearningList.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearLearningList } = learningSlice.actions;
export default learningSlice.reducer;
