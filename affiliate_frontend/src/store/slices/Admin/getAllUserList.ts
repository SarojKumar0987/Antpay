import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface UserDetails {
  id: string;
  name: string;
  email: string;
  // Add other fields based on your API response
}

interface UserListState {
  users: UserDetails[] | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserListState = {
  users: null,
  loading: false,
  error: null,
};

// Async thunk to fetch the user list
export const getUserList: any = createAsyncThunk<UserDetails[]>(
  'admin/getUserList',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.get(`${siteConfig.GET_ALL_USER_List}`);
      if (response.data.status) {
        return response.data.data;
      } else {
        return rejectWithValue(
          response.data.message || 'Failed to fetch user list',
        );
      }
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong',
      );
    }
  },
);

const userListSlice = createSlice({
  name: 'userList',
  initialState,
  reducers: {
    clearUserList: (state) => {
      state.users = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserList.fulfilled, (state, action: PayloadAction<UserDetails[]>) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(getUserList.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearUserList } = userListSlice.actions;
export default userListSlice.reducer;