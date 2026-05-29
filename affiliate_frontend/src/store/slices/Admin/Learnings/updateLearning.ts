import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface UpdateLearningPayload {
  id: string;
  product_category_id: string;
  duration: string; // Format: "HH:mm:ss"
  title: string;
  file?: string; // File path or URL (optional for update)
  status: 'active' | 'inactive';
}

interface UpdateLearningState {
  successMessage: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: UpdateLearningState = {
  successMessage: null,
  loading: false,
  error: null,
};

export const updateLearningById: any = createAsyncThunk<
  string, // success message
  UpdateLearningPayload,
  { rejectValue: string }
>('lms/updateLearningById', async (updateData, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      `${siteConfig.UPDATE_LEARNINGS_ADMIN}/${updateData.id}`,
      updateData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );

    if (response.status === 200 || response.status === 201) {
      toast.success(response?.data?.message || 'Learning updated successfully');
      return response?.data?.message || 'Learning updated successfully';
    } else {
      toast.error(response?.data?.message || 'Failed to update learning');
      return rejectWithValue(
        response?.data?.message || 'Failed to update learning',
      );
    }
  } catch (err: any) {
    console.error('Error updating learning:', err);
    toast.error(err?.response?.data?.message || 'Something went wrong');
    return rejectWithValue(
      err?.response?.data?.message || 'Something went wrong',
    );
  }
});

const updateLearningByIdSlice = createSlice({
  name: 'updateLearningById',
  initialState,
  reducers: {
    clearUpdateLearningState: (state) => {
      state.successMessage = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateLearningById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        updateLearningById.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.successMessage = action.payload;
        },
      )
      .addCase(
        updateLearningById.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearUpdateLearningState } = updateLearningByIdSlice.actions;
export default updateLearningByIdSlice.reducer;
