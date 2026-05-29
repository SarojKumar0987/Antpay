<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UsersAuthorisationCredential extends Model
{
    protected $table = 'users_authorisation_credentials';

    protected $fillable = [
        'assigned_by',
        'users_id',
        'product_id',
        'authorisation_status',
        'portal_url',
        'portal_username',
        'portal_password',
        'created_at',
        'updated_at'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function assignedBy()
    {
        return $this->belongsTo(Admin::class, 'assigned_by');
    }

}
