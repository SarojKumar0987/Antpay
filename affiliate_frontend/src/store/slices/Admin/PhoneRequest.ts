import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface UserDetails {
  user_id?: number | string;
  role_id?: number | string;
  lead_id?: number | string;
}

interface RequestPayload {
  reason: string;
  userDetails: UserDetails;
}

interface RequestState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

const initialState: RequestState = {
  loading: false,
  success: false,
  error: null,
};

// Phone Request
export const PhoneRequest: any = createAsyncThunk(
  'PhoneRequest/PhoneRequest',
  async (payload: RequestPayload, { rejectWithValue }) => {
    try {
      const formdata = new FormData();
      formdata.append('reason', payload.reason);

      if (payload.userDetails.lead_id && !payload.userDetails.user_id) {
        formdata.append('lead_id', payload.userDetails.lead_id.toString());
      } else if (payload.userDetails.user_id) {
        formdata.append('user_id', payload.userDetails.user_id.toString());
      }
      if (payload.userDetails.role_id) {
        formdata.append('role_id', payload.userDetails.role_id.toString());
      }

      const response = await authApi.post(
        `${siteConfig.POST_PHONE_REQUEST}`,
        formdata,
      );
      if (response.data.status) return response.data;
      return rejectWithValue(response.data.message || 'Failed to send phone request');
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to send phone request');
    }
  },
);

//  Email Request
export const EmailRequest: any = createAsyncThunk(
  'EmailRequest/EmailRequest',
  async (payload: RequestPayload, { rejectWithValue }) => {
    try {
      const formdata = new FormData();
      formdata.append('reason', payload.reason);

      if (payload.userDetails.lead_id && !payload.userDetails.user_id) {
        formdata.append('lead_id', payload.userDetails.lead_id.toString());
      } else if (payload.userDetails.user_id) {
        formdata.append('user_id', payload.userDetails.user_id.toString());
      }
      if (payload.userDetails.role_id) {
        formdata.append('role_id', payload.userDetails.role_id.toString());
      }

      const response = await authApi.post(
        `${siteConfig.POST_PHONE_REQUEST}`,
        formdata,
      );
      if (response.data.status) return response.data;
      return rejectWithValue(response.data.message || 'Failed to send email request');
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to send email request');
    }
  },
);

//  PAN Request
export const PanRequest: any = createAsyncThunk(
  'PanRequest/PanRequest',
  async (payload: RequestPayload, { rejectWithValue }) => {
    try {
      const formdata = new FormData();
      formdata.append('reason', payload.reason);

      if (payload.userDetails.lead_id && !payload.userDetails.user_id) {
        formdata.append('lead_id', payload.userDetails.lead_id.toString());
      } else if (payload.userDetails.user_id) {
        formdata.append('user_id', payload.userDetails.user_id.toString());
      }
      if (payload.userDetails.role_id) {
        formdata.append('role_id', payload.userDetails.role_id.toString());
      }

      const response = await authApi.post(
        `${siteConfig.POST_PHONE_REQUEST}`,
        formdata,
      );
      if (response.data.status) return response.data;
      return rejectWithValue(response.data.message || 'Failed to send PAN request');
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to send PAN request');
    }
  },
);

const RequestSlice = createSlice({
  name: 'sensitiveDataRequest',
  initialState,
  reducers: {
    resetRequestState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      //  Phone
      .addCase(PhoneRequest.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(PhoneRequest.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(PhoneRequest.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload as string;
      })

      //  Email
      .addCase(EmailRequest.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(EmailRequest.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(EmailRequest.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload as string;
      })

      //  PAN
      .addCase(PanRequest.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(PanRequest.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(PanRequest.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetRequestState } = RequestSlice.actions;

export default RequestSlice.reducer;
