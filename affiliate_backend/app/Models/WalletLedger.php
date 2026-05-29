<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class WalletLedger extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'admin_id',
        'transaction_nature',
        'transaction_id',
        'transaction_remark',
        'balance',
        'avl_balance',
        'transaction_type',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    // Define the relationships
    public function userdetails()
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    public function admin()
    {
        return $this->belongsTo(Admin::class);
    }
}
