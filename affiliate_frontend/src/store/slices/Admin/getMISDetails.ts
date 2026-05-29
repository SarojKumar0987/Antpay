import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../../pages/Authentication/api';
import siteConfig from '../../../util/siteConfig';

interface MISDetails {
    [key: string]: any;
}

interface MISState {
    data: MISDetails | null;
    loading: boolean;
    error: string | null;
}

interface Params {
    currentPage?: number;
    per_page?: number;
    product_id?: string,
    product_category_id?: string,
    product_sub_category_id?: string,
    created_date?: string,
}

const initialState: MISState = {
    data: null,
    loading: false,
    error: null,
};

export const getMISDetails: any = createAsyncThunk<
    MISDetails,
    Params | undefined,
    { rejectValue: string }
>('admin/getSubUser', async (params, { rejectWithValue }) => {
    try {
        const paramsObj: Record<string, any> = {};
        if (params?.currentPage && params?.per_page) {
            paramsObj.page = params.currentPage;
            paramsObj.per_page = params.per_page;
        }
        paramsObj.product_id = params?.product_id || '';
        paramsObj.product_category_id = params?.product_category_id || '';
        paramsObj.product_sub_category_id = params?.product_sub_category_id || '';
        paramsObj.created_at = params?.created_date || '';
        const url = siteConfig.GET_MIS_DETAILS;
        const response = await authApi.get(url, { params: paramsObj });
        if (response.status) {
            const resdata = response?.data?.data || [];
            return resdata
        }
    } catch (err: any) {
        return rejectWithValue(
            err.response?.data?.message || 'Something went wrong',
        );
    }
});


const MISDetailsSlice = createSlice({
    name: 'MISDetails',
    initialState,
    reducers: {
        clearMISDetailsDetails: (state) => {
            state.data = null;
            state.loading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getMISDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(
                getMISDetails.fulfilled,
                (state, action: PayloadAction<MISDetails>) => {
                    state.loading = false;
                    state.data = action.payload;
                },
            )
            .addCase(getMISDetails.rejected, (state, action: PayloadAction<any>) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { clearMISDetailsDetails } = MISDetailsSlice.actions;
export default MISDetailsSlice.reducer;
