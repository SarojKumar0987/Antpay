<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MisTxn extends Model
{
    protected $table = 'mis_txn';

    protected $primaryKey = 'id';

    protected $fillable = [
        'mapped_id',
        'lead_name',
        'product_id',
        'city',
        'product_category_id',
        'product_sub_category_id',
        'transaction_number',
        'transaction_status',
        'transaction_remark',
        'amount',
        'date',
    ];
}
