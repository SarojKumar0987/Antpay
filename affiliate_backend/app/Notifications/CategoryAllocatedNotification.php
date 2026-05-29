<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class CategoryAllocatedNotification extends Notification
{
    use Queueable;

    protected $data;

    /**
     * Create a new notification instance.
     */
    public function __construct(array $data)
    {
        $this->data = $data;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via($notifiable)
    {
        return ['database'];
    }

    /**
     * Store notification in database table columns.
     */
    public function toDatabase($notifiable)
    {
        return [
            'user_id'    => $this->data['user_id'], // from request, not $notifiable
            'identifier' => $this->data['identifier'] ?? null,
            'message'    => $this->data['message'] ?? '',
            'type'       => $this->data['type'] ?? 'category_allocated',
            'data'       => [
                'details' => $this->data['details'] ?? null,

            ],
        ];
    }
}
