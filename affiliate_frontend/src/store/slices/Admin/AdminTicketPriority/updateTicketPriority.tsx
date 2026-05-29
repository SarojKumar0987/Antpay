// updateTicketPrioritySlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface UpdateTicketPriorityPayload {
  id: number;
  message: string;
  priority: string;
  active: boolean;
}

interface UpdateTicketPriorityState {
  success: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: UpdateTicketPriorityState = {
  success: false,
  loading: false,
  error: null,
};

// Async thunk to update Ticket Priority
export const updateTicketPriority: any = createAsyncThunk(
  'ticketPriority/updateTicketPriority',
  async (payload: UpdateTicketPriorityPayload, { rejectWithValue }) => {
    try {
      const response = await authApi.put(
        `${siteConfig.UPDATE_TICKET_PRIORITY}/${payload.id}`,
        payload
      );

      if (response?.status === 200 || response?.status === 201) {
        return true;
      } else {
        return rejectWithValue(
          response.data.message || 'Failed to update ticket priority'
        );
      }
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong'
      );
    }
  }
);

const updateTicketPrioritySlice = createSlice({
  name: 'updateTicketPriority',
  initialState,
  reducers: {
    clearUpdateTicketPriority: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateTicketPriority.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTicketPriority.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(
        updateTicketPriority.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const { clearUpdateTicketPriority } = updateTicketPrioritySlice.actions;
export default updateTicketPrioritySlice.reducer;
