import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import siteConfig from '../../util/siteConfig';

interface DeleteLeadState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: DeleteLeadState = {
  loading: false,
  successMessage: null,
  error: null,
};

export const deleteLead: any = createAsyncThunk<
  string, // success message
  number, // input: lead_id
  { rejectValue: string }
>('lead/deleteLead', async (lead_id, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(
      `${siteConfig.LEAD_DELETE}/${lead_id}`,
    );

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

const deleteLeadSlice = createSlice({
  name: 'deleteLead',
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
      .addCase(deleteLead.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(deleteLead.fulfilled, (state, action: PayloadAction<string>) => {
        state.loading = false;
        state.successMessage = action.payload;
      })
      .addCase(deleteLead.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteStatus } = deleteLeadSlice.actions;
export default deleteLeadSlice.reducer;
