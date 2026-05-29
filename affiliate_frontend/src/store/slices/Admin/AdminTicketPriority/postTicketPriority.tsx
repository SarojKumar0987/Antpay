import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface PostTicketPriorityPayload {
  message: string;
  priority: string;
  active: boolean; // ✅ boolean instead of number
}

interface PostTicketPriorityState {
  success: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: PostTicketPriorityState = {
  success: false,
  loading: false,
  error: null,
};

// Async thunk to create Ticket Priority
export const postTicketPriority: any = createAsyncThunk(
  'ticketPriority/postTicketPriority',
  async (payload: PostTicketPriorityPayload, { rejectWithValue }) => {
    try {
      const response = await authApi.post(siteConfig.POST_TICKET_PRIORITY, payload);

      if (response?.status === 200 || response?.status === 201) {
        return response.data.data; // Return the created ticket priority data
      } else {
        return rejectWithValue(response.data.message || 'Failed to create ticket priority');
      }
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Something went wrong');
    }
  }
);

const postTicketPrioritySlice = createSlice({
  name: 'postTicketPriority',
  initialState,
  reducers: {
    clearPostTicketPriority: (state) => {
      state.success = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(postTicketPriority.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postTicketPriority.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(postTicketPriority.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearPostTicketPriority } = postTicketPrioritySlice.actions;
export default postTicketPrioritySlice.reducer;
