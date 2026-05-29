<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class LeadAdditional extends Model
{
    use HasFactory;

    protected $table = 'lead_additional_data';

    protected $fillable = [
        'user_id',
        'lead_id',
        'product_id',
        'additional_data',
        'transaction_status',
        'transaction_remark',
        'amount',
        'transaction_number',
    ];

    protected $casts = [
        'additional_data' => 'array',
        'amount' => 'decimal:2',
        'transaction_status' => 'integer',
    ];


    const TRANSACTION_PENDING = 1;
    const TRANSACTION_IN_PROGRESS = 2;
    const TRANSACTION_APPLICATION_SUBMITTED = 3;
    const TRANSACTION_SUCCESSFULLY_COMPLETED = 4;
    const TRANSACTION_REJECTED = 5;

    public function lead()
    {
        return $this->belongsTo(Leads::class);
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function walletLedger()
{
    return $this->hasOne(WalletLedger::class, 'user_id', 'user_id');
}


    public function getTransactionStatusTextAttribute()
    {
        return match($this->transaction_status) {
            self::TRANSACTION_PENDING => 'Pending',
            self::TRANSACTION_IN_PROGRESS => 'In Progress',
            self::TRANSACTION_APPLICATION_SUBMITTED => 'Application Submitted',
            self::TRANSACTION_SUCCESSFULLY_COMPLETED => 'Successfully Completed',
            self::TRANSACTION_REJECTED => 'Rejected',
            default => 'Unknown',
        };
    }
}
