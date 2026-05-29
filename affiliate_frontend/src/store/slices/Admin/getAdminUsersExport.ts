// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface AllAdminUsersExportData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface AllAdminUsersExportState {
  data: AllAdminUsersExportData | null;
  loading: boolean;
  error: string | null;
}

const initialState: AllAdminUsersExportState = {
  data: null,
  loading: false,
  error: null,
};

interface Params {
  currentPage: number;
  pageSize: number;
}

// Async thunk to fetch lead by ID
export const getAllAdminUsersExportData: any = createAsyncThunk<
AllAdminUsersExportData,
   Params | void, // allow undefined
  { rejectValue: string }
>('admin/getAllAdminUsersExportData', async (params, { rejectWithValue }) => {
  try {
    let url = siteConfig.GET_EXPORT_USER_DATA;

    const queryParams = new URLSearchParams();

    if (params) {
      if (params.currentPage)
        queryParams.append('page', params.currentPage.toString());
      if (params.pageSize)
        queryParams.append('per_page', params.pageSize.toString());
    }

    if ([...queryParams].length > 0) {
      url += `?${queryParams.toString()}`;
    }

    const response = await authApi.get(url);
    if (response.status === 200) {
        // toast.success(response?.data?.message);
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch admin users data',
    );
  }
});

const allAdminUsersExportsDataSlice = createSlice({
  name: 'allAdminUsersExport',
  initialState,
  reducers: {
    //  Optional: Clear data manually
    clearAllAdminUsersExportData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllAdminUsersExportData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllAdminUsersExportData.fulfilled,
        (state, action: PayloadAction<AllAdminUsersExportData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getAllAdminUsersExportData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearAllAdminUsersExportData } = allAdminUsersExportsDataSlice.actions;
export default allAdminUsersExportsDataSlice.reducer;
