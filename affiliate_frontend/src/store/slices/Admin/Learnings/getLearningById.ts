import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import siteConfig from '../../../../util/siteConfig';
import { authApi } from '../../../../pages/Authentication/api';
import { getIsAdmin } from '../../../../util/commonUtilityFunction';

interface LearningItem {
  id: string;
  title: string;
  duration: string;
  product_category_id: string;
  product_category_name: string;
  file: string;
  status: string;
  // Add other fields if available
}

interface LearningByIdState {
  data: LearningItem | null;
  loading: boolean;
  error: string | null;
}

const initialState: LearningByIdState = {
  data: null,
  loading: false,
  error: null,
};

// Async thunk to fetch learning by ID
export const getLearningById: any = createAsyncThunk<
  LearningItem,
  string,
  { rejectValue: string }
>('learning/getLearningById', async (learning_id, { rejectWithValue }) => {
  try {
    const url = getIsAdmin() ? `${siteConfig.GET_BY_ID_LEARNINGS_ADMIN}/${learning_id}` : `${siteConfig.GET_BY_ID_LEARNINGS_USER}/${learning_id}`;
    const response = await authApi.get(url);
    if (response.status === 200 && response.data.status) {
      return response.data.data;
    } else {
      toast.error(response?.data?.message || 'Failed to fetch learning');
      return rejectWithValue(response?.data?.message || 'Failed to fetch learning');
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch learning',
    );
  }
});

const learningByIdSlice = createSlice({
  name: 'learningById',
  initialState,
  reducers: {
    clearLearningByIdData(state) {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLearningById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLearningById.fulfilled, (state, action: PayloadAction<LearningItem>) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getLearningById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearLearningByIdData } = learningByIdSlice.actions;
export default learningByIdSlice.reducer;
