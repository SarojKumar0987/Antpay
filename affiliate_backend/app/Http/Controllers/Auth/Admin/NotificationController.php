<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Notification;

class NotificationController extends Controller
{
    /**
     * Get unread notifications for logged-in admin
     */
   public function index(Request $request)
{
    $admin = Auth::guard('admin')->user();

    if (!$admin) {
        return response()->json(['message' => 'Unauthenticated.'], 401);
    }

    $perPage = $request->input('per_page', null);

    // Base query: Notifications for all admins or specific to this admin
    $query = Notification::where(function ($q) use ($admin) {
            $q->whereNull('user_id')
              ->orWhere('user_id', $admin->id);
        })
        ->where('notifiable', 'admin')
        ->latest();

    // Clone the query for unread count before pagination (avoid affecting the original query)
    $unreadCount = (clone $query)->whereNull('read_at')->count();

    // Apply pagination if requested
    $notifications = $perPage ? $query->paginate($perPage) : $query->get();

    return response()->json([
        'status' => true,
        'unread_count' => $unreadCount,
        'notifications' => $notifications,
    ]);
}


    /**
     * Mark a notification as read
     */
    public function markAsRead($id)
    {
        $admin = Auth::guard('admin')->user();

        if (!$admin) {
            return response()->json([
                 'status' => false,
                 'message' => 'Unauthenticated.'], 401);
        }

        $notification = Notification::where('id', $id)
            ->where(function ($query) use ($admin) {
                $query->whereNull('user_id')
                      ->orWhere('user_id', $admin->id);
            })
            ->where('notifiable', 'admin')
            ->first();

        if (!$notification) {
            return response()->json([
                 'status' => false,
                 'message' => 'Notification not found.'], 404);
        }

        $notification->markAsRead();

        return response()->json([
            'status' => true,
            'message' => 'Notification marked as read.']
        );
    }

    /**
     * Get unread notifications for users (for display in admin panel)
     */
   public function userNotifications(Request $request)
{
    $perPage = $request->input('per_page', null);

    $query = Notification::where('notifiable', 'user')
        ->whereNull('read_at')
        ->latest();

    $notifications = $perPage ? $query->paginate($perPage) : $query->get();

    return response()->json([
        'status' => true,
        // 'unread_count' =>
        'notifications' => $notifications,
    ]);
}

    public function getAllNotifications()
{
    try {
        $notifications = Notification::latest()->get();

        return response()->json([
            'status' => true,
            'count' => $notifications->count(),
            'data' => $notifications
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'status' => false,
            'message' => 'Failed to fetch notifications.',
            'error' => $e->getMessage()
        ], 500);
    }
}
public function deleteNotification($id)
{
    try {
        $notification = Notification::find($id);

        if (!$notification) {
            return response()->json([
                'status' => false,
                'message' => 'Notification not found.'
            ], 404);
        }

        $notification->delete();

        return response()->json([
            'status' => true,
            'message' => 'Notification deleted successfully.'
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'status' => false,
            'message' => 'Failed to delete notification.',
            'error' => $e->getMessage()
        ], 500);
    }
}
}
