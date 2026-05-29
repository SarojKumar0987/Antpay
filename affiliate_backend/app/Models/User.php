<?php

namespace App\Models;
 use Illuminate\Notifications\Notifiable;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
        use Notifiable;

    protected $fillable = [
        'full_name', 'email', 'phone', 'buddy_type', 'dob_or_incorporation',
        'gst_details', 'aadhaar_number', 'pan_number', 'address_proof',
        'identity_proof', 'profile_logo', 'address_line', 'state', 'city',
        'pincode', 'password', 'otp', 'otp_expires_at',  'is_verified', 'gender',
        'password_changed_at','amount','type_id','secret_id','created_by','parent_id','status'
    ];

    protected $hidden = [
        'password', 'remember_token', 'otp', 'otp_expires_at', 'secret_id', 'password_changed_at', 'type_id'
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'otp_expires_at' => 'datetime',
        'is_verified' => 'boolean',
        'consent' => 'boolean',
        'dob_or_incorporation' => 'date',
        'password_changed_at' => 'datetime',
        'amount' => 'decimal:2',
        'status' => 'string',
    ];

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [
            'type_id' => $this->type_id,
            'guard' => 'user',
            'secret_id' => $this->secret_id,
        ];
    }
    public function bankAccount()
    {
        return $this->hasOne(UserBankAccount::class);
    }

    public function type()
    {
        return $this->belongsTo(Type::class, 'type_id');
    }

    public function leads()
    {
        return $this->hasMany(Leads::class);
    }
}
