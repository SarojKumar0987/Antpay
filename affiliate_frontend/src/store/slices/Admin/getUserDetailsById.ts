// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface UserByIdData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface UserByIdState {
  data: UserByIdData | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserByIdState = {
  data: null,
  loading: false,
  error: null,
};

// ✅ Async thunk to fetch lead by ID
export const getUserById: any = createAsyncThunk<
UserByIdData,
  string,
  { rejectValue: string }
>('admin/getUserById', async (user_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.GET_ALL_USERS_BY_ID}/${user_id}`);
    if (response.status === 200) {
        // toast.success(response?.data?.message);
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

const userByIdSlice = createSlice({
  name: 'userById',
  initialState,
  reducers: {
    // ✅ Optional: Clear data manually
    clearUserByIdData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getUserById.fulfilled,
        (state, action: PayloadAction<UserByIdData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearUserByIdData } = userByIdSlice.actions;
export default userByIdSlice.reducer;
