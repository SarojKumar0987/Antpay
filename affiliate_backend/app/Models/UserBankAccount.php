<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class UserBankAccount extends Model
{
    protected $fillable = [
        'bank_name', 'ifsc', 'account_number', 'user_id'
    ];


    public function alluserdata()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
