import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import { authApi } from '../../../../pages/Authentication/api';
interface UploadUsersCsvState {
  success: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: UploadUsersCsvState = {
  success: false,
  loading: false,
  error: null,
};

// Async thunk for uploading CSV file
export const uploadUsersCsv = createAsyncThunk<
  any,
  File,
  { rejectValue: string }
>('admin/uploadUsersCsv', async (file, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await authApi.post(
      `/api/admin/user-bulk-upload`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (response.data.status === true) {
      // toast.success(response.data.message || 'Users uploaded successfully');
      return response.data.message;
    } else {
      toast.error(response.data.message || 'Upload failed');
      return rejectWithValue(response.data.message || 'Upload failed');
    }
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Something went wrong');
    return rejectWithValue(err.response?.data?.message || 'Something went wrong');
  }
});

const uploadUsersCsvSlice = createSlice({
  name: 'uploadUsersCsv',
  initialState,
  reducers: {
    resetUploadUsersCsv: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadUsersCsv.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(uploadUsersCsv.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(uploadUsersCsv.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload;
      });
  },
});

export const { resetUploadUsersCsv } = uploadUsersCsvSlice.actions;
export default uploadUsersCsvSlice.reducer;
