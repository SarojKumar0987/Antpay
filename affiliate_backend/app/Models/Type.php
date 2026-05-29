<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Type extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', // Ensure this matches the field in your types table
    ];

    public function admins()
    {
        return $this->hasMany(Admin::class, 'type_id');
    }

    public function users()
    {
        return $this->hasMany(User::class, 'type_id');
    }
}
