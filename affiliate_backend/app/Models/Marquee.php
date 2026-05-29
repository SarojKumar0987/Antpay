<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;

use Illuminate\Database\Eloquent\Model;

class Marquee extends Model
{
        use HasFactory;

    protected $fillable = ['message', 'is_active'];

public function marquee()
    {
        return $this->belongsTo(Marquee::class, 'marquee_id', 'id');
    }
}
