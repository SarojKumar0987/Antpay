import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';
import toast from 'react-hot-toast';

interface UserMasterDetails {
  name: string;
  role: string;
}

interface UserMasterState {
  userMasterDetails: UserMasterDetails[] | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  start_date?: string;
  end_date?: string;
  status?: string;
  gender?: string;
  city?: string;
  state?: string;
  buddy_type?: boolean;
  search?: string;
}

const initialState: UserMasterState = {
  userMasterDetails: null,
  loading: false,
  error: null,
};

export const getUserMasterDetails: any = createAsyncThunk<
  UserMasterDetails[],
  Params | undefined,
  { rejectValue: string }
>('admin/getUserMasterDetails', async (params, { rejectWithValue }) => {
  try {
    let url = siteConfig.GET_ALL_USER_MASTER;
    const paramsObj: any = {};

    if (params?.currentPage && params?.pageSize) {
      paramsObj.page = params.currentPage;
      paramsObj.per_page = params.pageSize;
    }
    if (params?.start_date) {
      paramsObj.start_date = params.start_date;
      paramsObj.end_date = params.end_date;
    }
    if (params?.status && params?.status) {
      paramsObj.status = params.status;
    }
    if (params?.gender && params?.gender) {
      paramsObj.gender = params.gender;
    }
    if (params?.city && params?.city) {
      paramsObj.city = params.city;
    }
    if (params?.state && params?.state) {
      paramsObj.state = params.state;
    }
    if (params?.buddy_type && params?.buddy_type) {
      paramsObj.buddy_type = params.buddy_type;
    }
    if (params?.search && params?.search) {
      paramsObj.search = params.search;
    }

    const response = await authApi.get(url, { params: paramsObj });

    if (response.status === 200) {
      return response?.data;
    } else {
      toast.error(response?.data?.message);
      return rejectWithValue(
        response?.data?.message || 'Failed to fetch user master details',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const userMasterSlice = createSlice({
  name: 'userMaster',
  initialState,
  reducers: {
    clearUserMasterDetails: (state) => {
      state.userMasterDetails = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserMasterDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getUserMasterDetails.fulfilled,
        (state, action: PayloadAction<UserMasterDetails[]>) => {
          state.loading = false;
          state.userMasterDetails = action.payload;
        },
      )
      .addCase(
        getUserMasterDetails.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearUserMasterDetails } = userMasterSlice.actions;
export default userMasterSlice.reducer;
