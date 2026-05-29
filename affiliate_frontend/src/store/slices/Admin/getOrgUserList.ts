import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';
import toast from 'react-hot-toast';

interface OrgUserDetails {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface OrgUserListState {
  data: OrgUserDetails | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  start_date?: string;
  end_date?: string;
  gender?: string;
  status?: string;
  department?: string;
  search?: string
}

const initialState: OrgUserListState = {
  data: null,
  loading: false,
  error: null,
};

// Async thunk to fetch the user list
export const getOrgUserList: any = createAsyncThunk<
  OrgUserDetails[],
  Params | undefined,
  { rejectValue: string }
>('admin/getUserList', async (params, { rejectWithValue }) => {
  try {
    let url = siteConfig.GET_ADMIN_ORG_LISTING;
    const queryParams = new URLSearchParams();

    if (params?.currentPage)
      queryParams.append('page', params.currentPage.toString());
    if (params?.pageSize)
      queryParams.append('per_page', params.pageSize.toString());

    if (params?.start_date) queryParams.append('start_date', params.start_date);
    if (params?.end_date) queryParams.append('end_date', params.end_date);
    if (params?.gender) queryParams.append('gender', params.gender);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.department) queryParams.append('department', params.department);
    if(params?.search) queryParams.append('search',params.search)

    if ([...queryParams].length > 0) {
      url += `?${queryParams.toString()}`;
    }

    const response = await authApi.get(url);
    if (response.status === 200) {
      return response.data.data;
    } else {
      return rejectWithValue(
        response.data.message || 'Failed to fetch user list',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.error || 'Something went wrong',
    );
  }
});

const orgUserListSlice = createSlice({
  name: 'orgUserList',
  initialState,
  reducers: {
    clearOrgUserList: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOrgUserList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getOrgUserList.fulfilled,
        (state, action: PayloadAction<OrgUserDetails[]>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getOrgUserList.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearOrgUserList } = orgUserListSlice.actions;
export default orgUserListSlice.reducer;
