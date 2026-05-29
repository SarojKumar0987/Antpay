<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class ProductCommission extends Model
{
    use Notifiable;
    protected $fillable = [
        'product_category_id',
        'product_sub_category_id',
        'product_id',
        'txn_range_from',
        'txn_range_to',
        'commission_type',
        'commission_value',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
    public function productCategory()
    {
        return $this->belongsTo(ProductCategory::class);
    }
    public function productSubCategory()
    {
        return $this->belongsTo(ProductSubCategory::class);
    }
}
