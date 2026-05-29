import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import siteConfig from '../../util/siteConfig';

interface SubUserDetails {
  name: string;
  role: string;
}

interface SubUserState {
  subUserDetails: SubUserDetails | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  end_date?:string,
  start_date?:string,
  search?:string,
  gender?:string,
  status?:string,
  state?:string,
  city?:string,
}

const initialState: SubUserState = {
  subUserDetails: null,
  loading: false,
  error: null,
};

export const getSubUser: any = createAsyncThunk<
  SubUserDetails,
  Params | undefined,
  { rejectValue: string }
>('admin/getSubUser', async (params, { rejectWithValue }) => {
  try {
    let url = siteConfig.GET_ALL_SUB_USER;
    const paramsObj: any = {};

    if (params?.currentPage && params?.pageSize) {
      paramsObj.currentPage = params.currentPage;
      paramsObj.per_page = params.pageSize;
    }
    if (params?.start_date && params.end_date) {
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
    if (params?.search && params?.search) {
      paramsObj.search = params.search;
    }
    const response = await authApi.get(url,{params:paramsObj});
    if (response.data.status) {
      return response.data;
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const subUserSlice = createSlice({
  name: 'subUser',
  initialState,
  reducers: {
    clearSubUserDetails: (state) => {
      state.subUserDetails = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSubUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getSubUser.fulfilled,
        (state, action: PayloadAction<SubUserDetails>) => {
          state.loading = false;
          state.subUserDetails = action.payload;
        },
      )
      .addCase(getSubUser.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSubUserDetails } = subUserSlice.actions;
export default subUserSlice.reducer;
