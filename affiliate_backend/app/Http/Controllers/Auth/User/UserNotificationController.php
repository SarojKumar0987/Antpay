<?php

namespace App\Http\Controllers\Auth\User;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Notifications\DatabaseNotification;
use App\Models\Notification;

class UserNotificationController extends Controller
{
    public function index()
    {
        $admin = Auth::guard('user')->user();

        if (!$admin) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $notifications = Notification::where(function ($query) use ($admin) {
                $query->whereNull('user_id')
                      ->orWhere('user_id', $admin->id);
            })
            ->where('notifiable', 'user')
            ->latest()
            ->get();

        return response()->json([
            'status' => true,
            'unread_count' => $notifications->whereNull('read_at')->count(),
            'notifications' => $notifications,
        ]);
    }




    public function markAsRead($id)
    {
        $admin = Auth::guard('user')->user();

        if (!$admin) {
            return response()->json([
                'status'=>false,
                'message' => 'Unauthenticated.'], 401);
        }


        $notification = Notification::where('id', $id)
            ->where(function ($query) use ($admin) {
                $query->whereNull('user_id')
                      ->orWhere('user_id', $admin->id);
            })
            ->where('notifiable', 'user')
            ->first();

        if (!$notification) {
            return response()->json([
                 'status'=>false,
                 'message' => 'Notification not found.'], 404);
        }

        $notification->markAsRead();

        return response()->json([
             'status'=>true,
             'message' => 'Notification marked as read.']);
    }

}
