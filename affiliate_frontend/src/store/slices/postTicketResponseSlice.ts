import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';

interface TicketResponsePayload {
  id: string;
  message: string;
  attachment?: File | null;
}

interface TicketResponseState {
  loading: boolean;
  successMessage: string | null;
  error: string | null;
}

const initialState: TicketResponseState = {
  loading: false,
  successMessage: null,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

export const postTicketResponse: any = createAsyncThunk<
  string,
  TicketResponsePayload,
  { rejectValue: string }
>(
  'ticketResponse/post',
  async ({ id, message, attachment }, { rejectWithValue }) => {
    try {
      const isAdmin = getIsAdmin();

      let url = isAdmin
        ? siteConfig.POST_TICKET_RESPONSE_ADMIN
        : siteConfig.POST_TICKET_RESPONSE_USER;

      const formData = new FormData();
      formData.append('message', message);
      if (attachment) {
        formData.append('attachment', attachment);
      }

      const response = await authApi.post(`${url}/${id}/response`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.status) {
        // toast.success(response.data.message || 'Response sent successfully');
        return response.data.message || 'Response sent successfully';
      } else {
        toast.error(response.data.message || 'Failed to send response');
        return rejectWithValue(
          response.data.message || 'Failed to send response',
        );
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Something went wrong');
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong',
      );
    }
  },
);

const postTicketResponseSlice = createSlice({
  name: 'ticketResponse',
  initialState,
  reducers: {
    clearTicketResponseState: (state) => {
      state.loading = false;
      state.successMessage = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(postTicketResponse.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(
        postTicketResponse.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loading = false;
          state.successMessage = action.payload;
        },
      )
      .addCase(
        postTicketResponse.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearTicketResponseState } = postTicketResponseSlice.actions;
export default postTicketResponseSlice.reducer;
