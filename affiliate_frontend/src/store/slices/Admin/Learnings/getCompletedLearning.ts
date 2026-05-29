import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface CompletedLearningUser {
  full_name: string;
  email: string;
  buddy_type: string;
  phone: string;
}

interface CompletedLearningItem {
  id: number;
  product_category_id: number;
  product_category_name: string;
  lms_id: number;
  timing_title: string;
  timing_category: string;
  user: CompletedLearningUser;
}

interface CompletedLearningState {
  completedLearnings: CompletedLearningItem[];
  loading: boolean;
  error: string | null;
}

const initialState: CompletedLearningState = {
  completedLearnings: [],
  loading: false,
  error: null,
};

// Async thunk to fetch completed learning list
export const getCompletedLearning: any = createAsyncThunk<CompletedLearningItem[]>(
  'learning/getCompletedLearning',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.get(siteConfig.GET_ALL_COMPLETED_LEARNINGS_ADMIN);
      if (response.data.status) {
        return response?.data?.data;
      } else {
        return rejectWithValue(
          response.data.message || 'Failed to fetch completed learnings',
        );
      }
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong',
      );
    }
  }
);

const completedLearningSlice = createSlice({
  name: 'completedLearning',
  initialState,
  reducers: {
    clearCompletedLearningList: (state) => {
      state.completedLearnings = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCompletedLearning.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCompletedLearning.fulfilled, (state, action: PayloadAction<CompletedLearningItem[]>) => {
        state.loading = false;
        state.completedLearnings = action.payload;
      })
      .addCase(getCompletedLearning.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCompletedLearningList } = completedLearningSlice.actions;
export default completedLearningSlice.reducer;
