import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface DeleteAdminBuddyUserState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: DeleteAdminBuddyUserState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const deleteAdminBuddyUser: any = createAsyncThunk<
  string, // on success, return message (assumed)
  number, // user_id as input
  { rejectValue: string }
>('lead/deleteAdminBuddyUser', async (user_id, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(`${siteConfig.DELETE_USER_DETAILS}/${user_id}`);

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

const deleteAdminBuddyUserSlice = createSlice({
  name: 'deleteAdminBuddyUser',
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
      .addCase(deleteAdminBuddyUser.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(deleteAdminBuddyUser.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(deleteAdminBuddyUser.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteStatus } = deleteAdminBuddyUserSlice.actions;
export default deleteAdminBuddyUserSlice.reducer;
