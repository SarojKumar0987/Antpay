import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';
import { getIsAdmin } from '../../../../util/commonUtilityFunction';

export interface TicketPriorityItem {
  id: number;
  message: string;
  priority: 'low' | 'medium' | 'high' | string; // fallback for unknown values
  active: number;
  created_at: string;
  updated_at: string;
}

export interface TicketPriorityResponse {
  current_page: number;
  data: TicketPriorityItem[];
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  next_page_url?: string | null;
  prev_page_url?: string | null;
}

interface TicketPriorityState {
  priorities: TicketPriorityResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: TicketPriorityState = {
  priorities: null,
  loading: false,
  error: null,
};

interface Params {
  currentPage?: number;
  pageSize?: number;
}

// Async thunk
export const getTicketPriorities: any = createAsyncThunk<
  TicketPriorityResponse,
  Params | undefined,
  { rejectValue: string }
>('ticketPriority/getTicketPriorities', async (params, { rejectWithValue }) => {
  try {
    const url = getIsAdmin()
      ? `${siteConfig.GET_ALL_TICKET_PRIORITY}`
      : `${siteConfig.GET_ALL_TICKET_PRIORITY_USER}`;

    const paramsObj: any = {};
    if (params?.currentPage && params?.pageSize) {
      paramsObj.page = params.currentPage;
      paramsObj.per_page = params.pageSize;
    }

    const response = await authApi.get(url, { params: paramsObj });

    if (response.data.status) {
      const payload = response.data.data;

      // ✅ Case 1: API returned plain array
      if (Array.isArray(payload)) {
        return {
          current_page: 1,
          data: payload,
          per_page: payload.length,
          total: payload.length,
          last_page: 1,
          from: 1,
          to: payload.length,
        } as TicketPriorityResponse;
      }

      // ✅ Case 2: API returned paginated object
      return payload as TicketPriorityResponse;
    } else {
      return rejectWithValue(
        response.data.message || 'Failed to fetch ticket priorities',
      );
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong',
    );
  }
});

const ticketPrioritySlice = createSlice({
  name: 'ticketPriority',
  initialState,
  reducers: {
    clearTicketPriorities: (state) => {
      state.priorities = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTicketPriorities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getTicketPriorities.fulfilled,
        (state, action: PayloadAction<TicketPriorityResponse>) => {
          state.loading = false;
          state.priorities = action.payload;
        },
      )
      .addCase(getTicketPriorities.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearTicketPriorities } = ticketPrioritySlice.actions;
export default ticketPrioritySlice.reducer;
