// features/lead/leadSlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../../util/siteConfig';

interface ProductCatLeadData {
  // Define the structure if known, e.g. id: string, name: string, etc.
  [key: string]: any;
}

interface ProductCatLeadState {
  data: ProductCatLeadData | null;
  loading: boolean;
  error: string | null;
}

interface Params {
  duration: string;
}

const initialState: ProductCatLeadState = {
  data: null,
  loading: false,
  error: null,
};

function getIsAdmin() {
  return localStorage.getItem('user_type') === '2';
}

// Async thunk to fetch dashboard card data
export const getProductCatLeadData: any = createAsyncThunk<
  ProductCatLeadState,
  Params | undefined,
  { rejectValue: string }
>('admin/getProductCatLeadData', async (params, { rejectWithValue }) => {
  const isAdmin = getIsAdmin();
  try {
    let url = isAdmin ? siteConfig.GET_LEAD_BY_PRODUCT_CAT_DATA_ADMIN_DASHBOARD : siteConfig.GET_LEAD_BY_PRODUCT_CAT_DATA_DASHBOARD;
    if (params?.duration) {
      url += `?range=${params.duration}`;
    }
    const response = await authApi.get(url);
    if (response.status === 200 || response.status === 201) {
      // toast.success(response?.data?.message);
      return response?.data;
    } else {
      toast.error(response?.data?.message);
    }
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || 'Failed to fetch product category lead data',
    );
  }
});

const ProductCatLeadDataSlice = createSlice({
  name: 'ProductCatLeadData',
  initialState,
  reducers: {
    // Optional: Clear data manually
    clearProductCatLeadData(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getProductCatLeadData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getProductCatLeadData.fulfilled,
        (state, action: PayloadAction<ProductCatLeadData>) => {
          state.loading = false;
          state.data = action.payload;
        },
      )
      .addCase(getProductCatLeadData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Unexpected error';
      });
  },
});

export const { clearProductCatLeadData } = ProductCatLeadDataSlice.actions;
export default ProductCatLeadDataSlice.reducer;
