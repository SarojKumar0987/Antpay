import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';

interface AdminDetails {
  name: string;
  role: string;
  // aur fields bhi ho sakte hain
}

interface AdminState {
  adminDetails: AdminDetails | null;
  loading: boolean;
  error: string | null;
}

const initialState: AdminState = {
  adminDetails: null,
  loading: false,
  error: null,
};

export const getAdminDetails: any = createAsyncThunk<AdminDetails>(
  'admin/getAdminDetails',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.get('/api/admin/details');
      if (response.data.status) {
        localStorage.setItem(
          'profile_logo',
          response?.data?.data?.profile_image,
        );
        localStorage.setItem('name', response?.data?.data?.full_name);
        localStorage.setItem('userDetails', JSON.stringify(response?.data?.data));
        return response.data.data;
      } else {
        return rejectWithValue(
          response.data.message || 'Failed to fetch admin details',
        );
      }
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Something went wrong',
      );
    }
  },
);

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearAdminDetails: (state) => {
      state.adminDetails = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAdminDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getAdminDetails.fulfilled,
        (state, action: PayloadAction<AdminDetails>) => {
          state.loading = false;
          state.adminDetails = action.payload;
        },
      )
      .addCase(
        getAdminDetails.rejected,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export const { clearAdminDetails } = adminSlice.actions;
export default adminSlice.reducer;
