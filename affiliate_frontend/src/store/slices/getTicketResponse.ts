import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';

interface TicketDetails {
  id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
  responses: {
    message: string;
    attachment_url?: string;
    responded_at: string;
  }[];
  // Add more fields as needed
}

interface GetTicketState {
  ticket: TicketDetails | null;
  loading: boolean;
  error: string | null;
}

const initialState: GetTicketState = {
  ticket: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

export const getTicketResponse: any = createAsyncThunk<
  TicketDetails,
  string, // ticket id
  { rejectValue: string }
>('ticket/getById', async (ticketId, { rejectWithValue }) => {
  try {
    const isAdmin = getIsAdmin();

    let url = isAdmin
      ? siteConfig.GET_TICKET_RESPONSE_ADMIN
      : siteConfig.GET_TICKET_RESPONSE_USER;

    const response = await authApi.get(`${url}/${ticketId}`);

    if (response.data.status) {
      return response.data.data as TicketDetails;
    } else {
      toast.error(response.data.message || 'Failed to fetch ticket');
      return rejectWithValue(response.data.message || 'Failed to fetch ticket');
    }
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Something went wrong');
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const getTicketResponseSlice = createSlice({
  name: 'getTicketResponse',
  initialState,
  reducers: {
    clearTicketDetails: (state) => {
      state.ticket = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTicketResponse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getTicketResponse.fulfilled,
        (state, action: PayloadAction<TicketDetails>) => {
          state.loading = false;
          state.ticket = action.payload;
        },
      )
      .addCase(
        getTicketResponse.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearTicketDetails } = getTicketResponseSlice.actions;
export default getTicketResponseSlice.reducer;
