import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface DeleteLMSLearningState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: DeleteLMSLearningState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const deleteLMSLearning: any = createAsyncThunk<
  string,  // success message
  number,  // input: learning_id
  { rejectValue: string }
>('lms/deleteLMSLearning', async (learning_id, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(`${siteConfig.DELETE_LEARNINGS_ADMIN}/${learning_id}`);

    if (response.data.status) {
      return response.data.message || 'LMS deleted successfully';
    } else {
      return rejectWithValue(response.data.message || 'Failed to delete LMS');
    }
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || 'Something went wrong!',
    );
  }
});

const deleteLMSLearningSlice = createSlice({
  name: 'deleteLMSLearning',
  initialState,
  reducers: {
    resetDeleteLMSStatus: (state) => {
      state.loading = false;
      state.successMessage = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteLMSLearning.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(deleteLMSLearning.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(deleteLMSLearning.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteLMSStatus } = deleteLMSLearningSlice.actions;
export default deleteLMSLearningSlice.reducer;
