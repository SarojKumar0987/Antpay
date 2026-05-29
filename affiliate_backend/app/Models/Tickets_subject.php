<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Tickets_subject extends Model
{
    use HasFactory;

    protected $fillable = [
        'message',
        'priority',
        'active',
    ];

    protected $table = 'tickets_subject';

     public function ticketSubject()
    {
        return $this->belongsTo(Tickets_subject::class, 'ticket_subject_id', 'id');
    }
}
