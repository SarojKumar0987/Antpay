// deleteTicketPrioritySlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface DeleteTicketPriorityState {
  success: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: DeleteTicketPriorityState = {
  success: false,
  loading: false,
  error: null,
};

// Async thunk for delete Ticket Priority
export const deleteTicketPriority: any = createAsyncThunk(
  'ticketPriority/deleteTicketPriority',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await authApi.delete(
        `${siteConfig.DELETE_TICKET_PRIORITY}/${id}`
      );

      if (response?.status === 200 || response?.status === 201) {
        return true;
      } else {
        return rejectWithValue(
          response.data.message || 'Failed to delete ticket priority'
        );
      }
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong'
      );
    }
  }
);

const deleteTicketPrioritySlice = createSlice({
  name: 'deleteTicketPriority',
  initialState,
  reducers: {
    clearDeleteTicketPriority: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteTicketPriority.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTicketPriority.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(
        deleteTicketPriority.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const { clearDeleteTicketPriority } = deleteTicketPrioritySlice.actions;
export default deleteTicketPrioritySlice.reducer;
