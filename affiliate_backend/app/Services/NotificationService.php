<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\Admin;
use App\Models\User;

class NotificationService
{
public function notifyAdmins(array $data)
{
    // Step 0: User jiske action se trigger hua
    $actingUser = $data['user'] ?? null; // pass user object or ID in $data['user']

    if (!$actingUser instanceof \App\Models\User) {
        $actingUser = User::find($data['user']);
    }

    if (!$actingUser) {
        return; // Invalid user
    }

    // Common notification message
    $message = $data['message'] . " (User: {$actingUser->full_name})";

    // Notify Admin always
    Notification::create([
        'identifier' => $data['identifier'] ?? null,
        'message'    => $message,
        'type'       => $data['type'] ?? 'admin_notification',
        'notifiable' => 'admin',
        'user_id'    => null, // For admin
        'details'    => json_encode($data['details'] ?? []),
        'read_at'    => null,
    ]);

    // If child + has parent, also notify parent
    if ($actingUser->buddy_type == 3 && $actingUser->parent_id) {
        Notification::create([
            'user_id'    => $actingUser->parent_id,
            'identifier' => $data['identifier'] ?? null,
            'message'    => $message,
            'type'       => 'user_parent_notification',
            'notifiable' => 'user',
            'details'    => json_encode($data['details'] ?? []),
            'read_at'    => null,
        ]);
    }
}
    /**
     * Notify specific user or all users (triggered by admin)
     */
    public function notifyUser(array $data)
    {
        if (!empty($data['user_id'])) {
            $user = User::find($data['user_id']);
            if (!$user) return;

            Notification::create([
                'user_id'    => $user->id,
                'admin_id'   => $data['admin_id'] ?? null, // 👈 store which admin triggered it
                'identifier' => $data['identifier'] ?? null,
                'message'    => $data['message'],
                'type'       => $data['type'] ?? 'user_notification',
                'notifiable' => 'user',
                'details'    => json_encode($data['details'] ?? []),
                'read_at'    => null,
            ]);
        } else {
            // No user_id — send null user entry
            Notification::create([
                'user_id'    => null,
                'admin_id'   => $data['admin_id'] ?? null, // 👈 still store admin if possible
                'identifier' => $data['identifier'] ?? null,
                'message'    => $data['message'],
                'type'       => $data['type'] ?? 'user_notification',
                'notifiable' => 'user',
                'details'    => json_encode($data['details'] ?? []),
                'read_at'    => null,
            ]);
        }
    }
}
