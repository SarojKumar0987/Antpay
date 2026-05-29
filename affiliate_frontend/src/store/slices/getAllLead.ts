import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import siteConfig from '../../util/siteConfig';
// import siteConfig, { ADMIN_ROLE_TYPE, USER_TYPE } from '../../util/siteConfig';

interface Lead {
  id: number;
  name: string;
}

interface LeadState {
  leads: Lead[];
  loading: boolean;
  error: string | null;
}

interface Params {
  currentPage: number;
  pageSize: number;
  start_date?: string;
  end_date?: string;
  state?: string;
  city?: string;
  product_category?: string;
  product_sub_category?: string;
  application_status?: string;
  eligibility_status?: string;
  search?: string;
}

const initialState: LeadState = {
  leads: [],
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

export const getAllLead: any = createAsyncThunk<
  Lead[],
  Params | void, // allow undefined
  { rejectValue: string }
>('lead/getAllLead', async (params, { rejectWithValue }) => {
  try {
    const isAdmin = getIsAdmin();
    let url = isAdmin ? siteConfig.ADMIN_LEAD_LIST : siteConfig.USER_LEAD_LIST;

    const queryParams = new URLSearchParams();

    if (params) {
      if (params.currentPage)
        queryParams.append('page', params.currentPage.toString());
      if (params.pageSize)
        queryParams.append('per_page', params.pageSize.toString());
      if (params.start_date)
        queryParams.append('start_date', params.start_date);
      if (params.end_date)
        queryParams.append('end_date', params.end_date);
      if (params.state)
        queryParams.append('state', params.state);
      if (params.city)
        queryParams.append('city', params.city);
      if (params.eligibility_status)
        queryParams.append('eligibility_status', params.eligibility_status);
      if (params.application_status)
        queryParams.append('application_status', params.application_status);
      if (params.product_category)
        queryParams.append('product_category', params.product_category);
      if (params.product_sub_category)
        queryParams.append('product_sub_category', params.product_sub_category);
      if (params.search)
        queryParams.append('search', params.search);
    }

    if ([...queryParams].length > 0) {
      url += `?${queryParams.toString()}`;
    }

    const response = await authApi.get(url);
    if (response.data.status) {
      return response.data.data;
    } else {
      return rejectWithValue(response.data.message || 'Failed to fetch leads');
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Something went wrong'
    );
  }
});


const leadSlice = createSlice({
  name: 'lead',
  initialState,
  reducers: {
    clearLeads: (state) => {
      state.leads = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllLead.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllLead.fulfilled, (state, action: PayloadAction<Lead[]>) => {
        state.loading = false;
        state.leads = action.payload;
      })
      .addCase(getAllLead.rejected, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearLeads } = leadSlice.actions;
export default leadSlice.reducer;
