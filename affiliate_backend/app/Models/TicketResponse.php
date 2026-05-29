<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class TicketResponse extends Model
{
    use HasFactory;
use Notifiable;
    protected $fillable = [
        'ticket_id',
        'responder_id',
        'responder_type',
        'message',
        'attachment',
        'is_internal',
    ];

    // TicketResponse belongs to Ticket
    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }
    public function user()
{
    return $this->belongsTo(User::class, 'user_id');
}


    // Get the responder model (User or Admin)
    public function responder()
    {
        // Polymorphic relation-like, manual because you have two tables
        if ($this->responder_type === 'users') {
            return $this->belongsTo(User::class, 'responder_id');
        } else {
            return $this->belongsTo(Admin::class, 'responder_id');
        }
    }
}
