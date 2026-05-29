import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import siteConfig from '../../util/siteConfig';

interface UserDetails {
  name: string;
  age: number;
}

interface UserState {
  userDetails: UserDetails | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  userDetails: null,
  loading: false,
  error: null,
};

export const getUserDetails: any = createAsyncThunk<UserDetails>(
  'user/getUserDetails',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.get(`${siteConfig.GET_USER_DETAILS}`);
      if (response.data.status) {
        const { profile_logo, buddy_type, full_name, id, parent_id, ...rest } =
          response.data.data;

        const localStorageItems = {
          profile_logo,
          buddy_type,
          name: full_name,
          id,
          parent_id,
          userDetails: JSON.stringify(response.data.data),
        };

        Object.entries(localStorageItems).forEach(([key, value]) =>
          localStorage.setItem(key, value as string),
        );

        return response.data.data;
      } else {
        return rejectWithValue(
          response.data.message || 'Failed to fetch user details',
        );
      }
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong',
      );
    }
  },
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUserDetails: (state) => {
      state.userDetails = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getUserDetails.fulfilled,
        (state, action: PayloadAction<UserDetails>) => {
          state.loading = false;
          state.userDetails = action.payload;
        },
      )
      .addCase(getUserDetails.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearUserDetails } = userSlice.actions;
export default userSlice.reducer;
