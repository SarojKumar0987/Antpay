import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../src/pages/Authentication/api';
import siteConfig from '../../../src/util/siteConfig';

interface TicketDetails {
  id: string;
  subject: string;
  priority: string;
  status: string;
  created_at: string;
  // Add more fields if needed based on your API response
}

interface TicketListState {
  tickets: {
    data: TicketDetails[];
    meta?: {
      last_page: number;
      [key: string]: any;
    };
  } | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage?: number;
  pageSize?: number;
  priority?: string;
  status?: ['open', 'closed', 'resolved', 'in_progress'];
  subject?: string;
}

const initialState: TicketListState = {
  tickets: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch all support tickets
export const getAllSupportTickets: any = createAsyncThunk<
  TicketListState['tickets'],
  Params | undefined,
  { rejectValue: string }
>(
  'support/getAllSupportTickets',
  async (params, { rejectWithValue }) => {
    try {
      const isAdmin = getIsAdmin();

      let url = isAdmin
        ? siteConfig.GET_ALL_TICKET_ADMIN
        : siteConfig.GET_ALL_TICKET_USER;
      if (params?.currentPage && params?.pageSize) {
        url += `?page=${params.currentPage}&per_page=${params.pageSize}`;
      }
      const paramsObj: any = {};
      if (params?.priority) {
        paramsObj.priority = params.priority;
      }
      if (params?.status) {
        paramsObj.status = params.status;
      }
      if (params?.subject) {
        paramsObj.subject = params.subject;
      }

      const response = await authApi.get(url, { params: paramsObj });
      if (response?.data?.status) {
        return response;
      } else {
        return rejectWithValue(
          response.data.message || 'Failed to fetch support tickets',
        );
      }
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong',
      );
    }
  },
);

const getAllSupportTicketSlice = createSlice({
  name: 'allSupportTickets',
  initialState,
  reducers: {
    clearAllSupportTickets: (state) => {
      state.tickets = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllSupportTickets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllSupportTickets.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.tickets = action.payload;
        },
      )
      .addCase(
        getAllSupportTickets.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearAllSupportTickets } = getAllSupportTicketSlice.actions;
export default getAllSupportTicketSlice.reducer;
