import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface LMSPayload {
  product_category_id: string;
  duration: string; // Format: "HH:mm:ss"
  title: string;
  file: string; // File path or URL
  status: 'active' | 'inactive';
}

interface LMSState {
  successMessage: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: LMSState = {
  successMessage: null,
  loading: false,
  error: null,
};

export const postLMS: any = createAsyncThunk<
  string, // success message
  LMSPayload,
  { rejectValue: string }
>('lms/postLMS', async (lmsData, { rejectWithValue }) => {
  try {
    const response = await authApi.post(`${siteConfig.POST_LEARNINGS_ADMIN}`, lmsData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        }
    });

    if (response.status === 200 || response.status === 201) {
      toast.success('LMS created successfully');
      return response?.data?.message || 'LMS created successfully';
    } else {
      toast.error(response?.data?.message || 'Failed to create LMS');
      return rejectWithValue(response?.data?.message || 'Failed to create LMS');
    }
  } catch (err: any) {
    toast.error(err?.response?.data?.message || 'Something went wrong');
    return rejectWithValue(err.response?.data?.message || 'Something went wrong');
  }
});

const lmsSlice = createSlice({
  name: 'lms',
  initialState,
  reducers: {
    clearLMSState: (state) => {
      state.successMessage = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(postLMS.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(postLMS.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(postLMS.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearLMSState } = lmsSlice.actions;
export default lmsSlice.reducer;
