// features/userProductUrls/userProductUrlsSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface UserProductUrlsData {
  [key: string]: any;
}

interface UserProductUrlsState {
  data: UserProductUrlsData | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserProductUrlsState = {
  data: null,
  loading: false,
  error: null,
};

export const getUserProductUrlsByUserId: any = createAsyncThunk<
  UserProductUrlsData,
  string,
  { rejectValue: string }
>('userProductUrls/getByUserId', async (userId, { rejectWithValue }) => {
  try {
    let response;
    if (userId) {
      response = await authApi.get(
        `${siteConfig.GET_USER_PRODUCT_URLS}/${userId}`,
      );
    } else {
      response = await authApi.get(
        `${siteConfig.GET_USER_PRODUCT_URLS_OF_USER_PORTAL}`,
      );
    }
    if (response.status === 200) {
      return response?.data;
    } else {
      toast.error(response?.data?.message || 'Failed to fetch product URLs');
      return rejectWithValue(response?.data?.message || 'Error');
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch user product URLs',
    );
  }
});

const userProductUrlsSlice = createSlice({
  name: 'userProductUrls',
  initialState,
  reducers: {
    clearUserProductUrlsData(state) {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserProductUrlsByUserId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getUserProductUrlsByUserId.fulfilled,
        (state, action: PayloadAction<UserProductUrlsData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getUserProductUrlsByUserId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearUserProductUrlsData } = userProductUrlsSlice.actions;
export default userProductUrlsSlice.reducer;
