<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NotificationUserView extends Model
{
    protected $table = 'notification_user_views';

    protected $fillable = [
        'notification_id',
        'user_id',
        'read_at',
    ];

    // ✅ Notification relationship (optional)
    public function notification()
    {
        return $this->belongsTo(Notification::class);
    }

    // ✅ User relationship (optional)
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
