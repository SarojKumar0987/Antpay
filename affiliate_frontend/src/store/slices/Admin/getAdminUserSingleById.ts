// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface AdminUserSingleByIdData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface AdminUserSingleByIdState {
  data: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: AdminUserSingleByIdState = {
  data: null,
  loading: false,
  error: null,
};

// Async thunk to fetch org user by ID
export const getAdminUserSingleById: any = createAsyncThunk<
AdminUserSingleByIdData,
  string,
  { rejectValue: string }
>('admin/getAdminUserSingleById', async (user_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.GET_ADMIN_USER_SINGLE_BY_ID}/${user_id}`);
    if (response.status === 200) {
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch lead data',
    );
  }
});

const adminUserSingleSlice = createSlice({
  name: 'adminUserSingle',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearAdminUserSingleByIdData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAdminUserSingleById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAdminUserSingleById.fulfilled,
        (state, action: PayloadAction<AdminUserSingleByIdData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getAdminUserSingleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearAdminUserSingleByIdData } = adminUserSingleSlice.actions;
export default adminUserSingleSlice.reducer;
