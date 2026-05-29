<?php

namespace App\Models;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    use Notifiable;

    use HasFactory;

    protected $fillable = [
        'user_id',
        'subject',
        'description',
        'tranjection_id',
        'status',
        'priority',
        'assigned_to',
        'attachment',
        'subject_ticket_id'

    ];

    // Ticket belongs to a User (normal user)
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    public function tickets_subject()
    {
        return $this->belongsTo(Tickets_subject::class);
    }

    // Ticket assigned to admin/support/accountant
    public function assignedTo()
    {
        return $this->belongsTo(Admin::class, 'assigned_to');
    }

    // Ticket has many responses
    public function responses()
    {
        return $this->hasMany(TicketResponse::class);
    }
}
