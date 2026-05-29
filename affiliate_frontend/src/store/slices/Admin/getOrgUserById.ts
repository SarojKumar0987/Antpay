// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface OrgUserData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface OrgUserByIdState {
  data: OrgUserData | null;
  loading: boolean;
  error: string | null;
}

const initialState: OrgUserByIdState = {
  data: null,
  loading: false,
  error: null,
};

// Async thunk to fetch org user by ID
export const getOrgUserById: any = createAsyncThunk<
OrgUserData,
  string,
  { rejectValue: string }
>('admin/getOrgUserById', async (org_user_id, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.GET_ADMIN_ORG_LISTING_BY_ID}/${org_user_id}`);
    if (response.status === 200) {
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

const orgUserSlice = createSlice({
  name: 'orgUser',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearOrgUserByIdData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOrgUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getOrgUserById.fulfilled,
        (state, action: PayloadAction<OrgUserData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getOrgUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearOrgUserByIdData } = orgUserSlice.actions;
export default orgUserSlice.reducer;
