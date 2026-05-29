import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../src/pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../src/util/siteConfig';

interface SubUserSingleByIdData {
  [key: string]: any;
}

interface SubUserSingleByIdState {
  data: SubUserSingleByIdData | null;
  loading: boolean;
  error: string | null;
}

const initialState: SubUserSingleByIdState = {
  data: null,
  loading: false,
  error: null,
};

export const getSubUserSingleById: any = createAsyncThunk<
  SubUserSingleByIdData,
  string,
  { rejectValue: string }
>('subUser/getSubUserSingleById', async (user_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(
      `${siteConfig.GET_SUB_USER_BY_ID}/${user_id}`,
    );
    if (response.status === 200) {
      return response?.data?.data.data;
    } else {
      toast.error(response?.data?.message);
      return rejectWithValue(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch sub-user data',
    );
  }
});

const subUserSingleSlice = createSlice({
  name: 'subUserSingle',
  initialState,
  reducers: {
    clearSubUserSingleByIdData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSubUserSingleById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getSubUserSingleById.fulfilled,
        (state, action: PayloadAction<SubUserSingleByIdData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getSubUserSingleById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearSubUserSingleByIdData } = subUserSingleSlice.actions;
export default subUserSingleSlice.reducer;
