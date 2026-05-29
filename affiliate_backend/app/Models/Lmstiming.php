<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lmstiming extends Model
{
    use HasFactory;

    protected $table = 'lmstiming';
    protected $fillable = [
        'user_id',
        'lms_id',
        'category',
        'title',
        'status',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function lms()
    {
        return $this->belongsTo(Lms::class);
    }
}
