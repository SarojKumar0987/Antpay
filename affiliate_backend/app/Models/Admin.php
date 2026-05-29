<?php

namespace App\Models;
use Illuminate\Notifications\Notifiable;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Contracts\JWTSubject;

class Admin extends Authenticatable implements JWTSubject
{
use Notifiable;
    protected $fillable = [
        'full_name', 'email', 'phone', 'password', 'role',
        'designation', 'department', 'employee_id', 'date_of_joining',
        'status', 'otp', 'is_verified', 'otp_expires_at', 'password_changed_at',
        'gender','type_id','secret_id'
    ];

    protected $hidden = [
        'password', 'otp', 'remember_token'
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'date_of_joining' => 'date',
        'last_login' => 'datetime',
        'otp_expires_at' => 'datetime',
        'is_verified' => 'boolean',
        'password_changed_at' => 'datetime'
    ];

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [
            'type_id' => $this->type_id,
            'guard' => 'admin',
            'secret_id' => $this->secret_id,
        ];
    }

    public function type()
    {
        return $this->belongsTo(Type::class, 'type_id');
    }
}
