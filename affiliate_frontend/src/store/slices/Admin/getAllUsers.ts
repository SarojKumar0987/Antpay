// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface AllUsersData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface AllUsersState {
  data: AllUsersData | null;
  loading: boolean;
  error: string | null;
}

const initialState: AllUsersState = {
  data: null,
  loading: false,
  error: null,
};

// Async thunk to fetch lead by ID
export const getAllUsersData: any = createAsyncThunk<
AllUsersData,
  string,
  { rejectValue: string }
>('admin/getAllUsersData', async (_, { rejectWithValue }) => {
  try {
    const response = await authApi.get(`${siteConfig.GET_ALL_USERS}`);
    
    if (response.status === 200) {
        // toast.success(response?.data?.message);
      return response?.data?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch all users data',
    );
  }
});

const allUsersDataSlice = createSlice({
  name: 'allUsers',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearAllUsersData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllUsersData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAllUsersData.fulfilled,
        (state, action: PayloadAction<AllUsersData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getAllUsersData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearAllUsersData } = allUsersDataSlice.actions;
export default allUsersDataSlice.reducer;
