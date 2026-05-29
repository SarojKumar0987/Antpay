import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface DeleteCommissionState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: DeleteCommissionState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const deleteCommission: any = createAsyncThunk<
  string, // on success, return message (assumed)
  number, // lead_id as input
  { rejectValue: string }
>('lead/deleteCommission', async (commission_id, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(`${siteConfig.DELETE_PRODUCT_COMMISSION_DETAILS}/${commission_id}`);

    if (response.data.status) {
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

const deleteCommissionSlice = createSlice({
  name: 'deleteCommission',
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
      .addCase(deleteCommission.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(deleteCommission.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(deleteCommission.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteStatus } = deleteCommissionSlice.actions;
export default deleteCommissionSlice.reducer;
