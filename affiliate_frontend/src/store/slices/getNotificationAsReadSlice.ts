import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../pages/Authentication/api';
import toast from 'react-hot-toast';
import siteConfig from '../../util/siteConfig';

interface NotificationReadState {
    success: boolean;
    loading: boolean;
    error: string | null;
    lastReadNotificationId: string | null;
}

const initialState: NotificationReadState = {
    success: false,
    loading: false,
    error: null,
    lastReadNotificationId: null,
};

function getIsAdmin() {
    return localStorage.getItem('user_type') === '2';
}

export const markNotificationAsRead: any = createAsyncThunk<
    { id: string },
    string,
    { rejectValue: string }
>('notifications/markAsRead', async (notificationId, { rejectWithValue }) => {
    try {
        const isAdmin = getIsAdmin();

        const url = isAdmin
            ? `${siteConfig.MARK_NOTIFICATION_AS_READ_ADMIN}/${notificationId}`
            : `${siteConfig.MARK_NOTIFICATION_AS_READ_USER}/${notificationId}`;

        const response = await authApi.post(url);

        if (response.data.status) {
            // toast.success('Marked as read');
            return { id: notificationId };
        } else {
            toast.error(response.data.message || 'Failed to mark as read');
            return rejectWithValue(response.data.message || 'Failed to mark as read');
        }
    } catch (err: any) {
        toast.error(err.response?.data?.message || 'Something went wrong');
        return rejectWithValue(err.response?.data?.message || 'Something went wrong');
    }
});

const getNotificationAsReadSlice = createSlice({
    name: 'notificationAsRead',
    initialState,
    reducers: {
        resetNotificationReadState: (state) => {
            state.success = false;
            state.loading = false;
            state.error = null;
            state.lastReadNotificationId = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(markNotificationAsRead.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(
                markNotificationAsRead.fulfilled,
                (state, action: PayloadAction<{ id: string }>) => {
                    state.loading = false;
                    state.success = true;
                    state.lastReadNotificationId = action.payload.id;
                },
            )
            .addCase(
                markNotificationAsRead.rejected,
                (state, action: PayloadAction<any>) => {
                    state.loading = false;
                    state.error = action.payload;
                    state.success = false;
                },
            );
    },
});

export const { resetNotificationReadState } = getNotificationAsReadSlice.actions;
export default getNotificationAsReadSlice.reducer;