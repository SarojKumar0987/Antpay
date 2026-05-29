import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';

interface UpdateStatusPayload {
  id: string; // ticket ID
  status: string; // new status value
}

interface TicketStatusState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: TicketStatusState = {
  loading: false,
  successMessage: null,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

export const updateTicketStatus: any = createAsyncThunk<
  string, // success message
  UpdateStatusPayload,
  { rejectValue: string }
>('ticket/updateStatus', async ({ id, status }, { rejectWithValue }) => {
  try {
    const isAdmin = getIsAdmin();

    let url = isAdmin
      ? siteConfig.UPDATE_TICKET_STATUS_BY_ADMIN
      : siteConfig.UPDATE_TICKET_STATUS_BY_USER;

    const response = await authApi.post(`${url}/${id}/status`, { status });

    if (response.data.status) {
      // toast.success(
      //   response.data.message || 'Ticket status updated successfully',
      // );
      return response.data.message || 'Ticket status updated successfully';
    } else {
      toast.error(response.data.message || 'Failed to update status');
      return rejectWithValue(
        response.data.message || 'Failed to update status',
      );
    }
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Something went wrong');
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const ticketStatusSlice = createSlice({
  name: 'ticketStatus',
  initialState,
  reducers: {
    clearTicketStatusState: (state) => {
      state.loading = false;
      state.successMessage = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateTicketStatus.pending, (state) => {
        state.loading = true;
        state.successMessage = null;
        state.error = null;
      })
      .addCase(
        updateTicketStatus.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.successMessage = action.payload;
        },
      )
      .addCase(
        updateTicketStatus.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearTicketStatusState } = ticketStatusSlice.actions;
export default ticketStatusSlice.reducer;
