<?php

namespace App\Models;
use Illuminate\Support\Carbon;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Notification extends Model
{
    use HasFactory;

    protected $table = 'notification';

    protected $fillable = [
        'user_id',
        'identifier',
        'message',
        'type',
        'notifiable',
        'details',
        'read_at',
    ];

    protected $casts = [
        'details' => 'array',
        'read_at' => 'datetime',
    ];

    // Optional: relation with user/admin if needed
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function admin()
    {
        return $this->belongsTo(Admin::class, 'user_id');
    }
     public function isUnread()
    {
        return is_null($this->read_at);
    }

    public function markAsRead()
    {
        $this->update(['read_at' => Carbon::now()]);
    }
}
