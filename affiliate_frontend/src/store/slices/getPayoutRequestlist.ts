// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';

interface AllPayoutData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface AllPayoutState {
  data: AllPayoutData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  username?: string
  search?: string
}

const initialState: AllPayoutState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch commission
export const getAllPayoutData: any = createAsyncThunk<
  AllPayoutState,
  Params | undefined,
  { rejectValue: string }
>('admin/getAllPayoutData', async (params, { rejectWithValue }) => {
  const isAdmin = getIsAdmin();
  try {
    let url = isAdmin ? siteConfig.GET_PAYOUT_LIST_ADMIN : siteConfig.GET_PAYOUT_LIST;
    const paramsObj: any = {};

    if (params?.currentPage && params?.pageSize) {
      paramsObj.currentPage = params.currentPage;
      paramsObj.per_page = params.pageSize;
    }
    if (params?.username) {
      paramsObj.user_name = params.username
    }
    if (params?.search) {
      paramsObj.search = params.search
    }

    const response = await authApi.get(url, { params: paramsObj });
    if (response.status === 200) {
      // toast.success(response?.data?.message);
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch payout data',
    );
  }
});

const allPayoutDataSlice = createSlice({
  name: 'allPayout',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearAllPayoutData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllPayoutData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllPayoutData.fulfilled,
        (state, action: PayloadAction<AllPayoutData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getAllPayoutData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearAllPayoutData } = allPayoutDataSlice.actions;
export default allPayoutDataSlice.reducer;
