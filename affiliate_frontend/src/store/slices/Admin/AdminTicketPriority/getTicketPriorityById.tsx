import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../../pages/Authentication/api';
import siteConfig from '../../../../util/siteConfig';

interface TicketPriorityItem {
  id: number;
  message: string;
  priority: string;
  active: number;
  created_at?: string;
  updated_at?: string;
}

interface TicketPriorityByIdState {
  ticketPriority: TicketPriorityItem | null;
  loading: boolean;
  error: string | null;
}

const initialState: TicketPriorityByIdState = {
  ticketPriority: null,
  loading: false,
  error: null,
};

// Async thunk to fetch ticket priority by ID
export const getTicketPriorityById: any = createAsyncThunk<TicketPriorityItem, number>(
  'ticketPriority/getTicketPriorityById',
  async (id, { rejectWithValue }) => {
    try {
      const url = `${siteConfig.GET_TICKET_PRIORITY_BY_ID}/${id}`;
      const response = await authApi.get(url);

      if (response.data.status) {
        return response.data.data;
      } else {
        return rejectWithValue(response.data.message || 'Failed to fetch ticket priority');
      }
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Something went wrong');
    }
  }
);

const getTicketPriorityByIdSlice = createSlice({
  name: 'ticketPriorityById',
  initialState,
  reducers: {
    clearTicketPriorityById: (state) => {
      state.ticketPriority = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTicketPriorityById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getTicketPriorityById.fulfilled,
        (state, action: PayloadAction<TicketPriorityItem>) => {
          state.loading = false;
          state.ticketPriority = action.payload;
        }
      )
      .addCase(getTicketPriorityById.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearTicketPriorityById } = getTicketPriorityByIdSlice.actions;
export default getTicketPriorityByIdSlice.reducer;
