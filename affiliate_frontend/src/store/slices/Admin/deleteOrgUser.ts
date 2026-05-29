import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface DeleteOrgUserState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: DeleteOrgUserState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const deleteOrgUser: any = createAsyncThunk<
  string, // on success, return message (assumed)
  number, // lead_id as input
  { rejectValue: string }
>('lead/deleteOrgUser', async (org_user_id, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(`${siteConfig.DELETE_ADMIN_ORG_USER}/${org_user_id}`);

    if (response.status === 200) {
      return response.data.message; // success message
    } else {
      return rejectWithValue(response.data.message || 'Failed to delete lead');
    }
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || 'Something went wrong!',
    );
  }
});

const deleteOrgUserSlice = createSlice({
  name: 'deleteOrgUser',
  initialState,
  reducers: {
    resetDeleteStatus: (state) => {
      state.loading = false;
      state.successMessage = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteOrgUser.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(deleteOrgUser.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(deleteOrgUser.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteStatus } = deleteOrgUserSlice.actions;
export default deleteOrgUserSlice.reducer;
