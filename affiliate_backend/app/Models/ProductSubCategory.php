<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;
class ProductSubCategory extends Model
{
    use Notifiable;
    protected $fillable = [
        'product_category_id',
        'parent_category_name',
        'parent_category_code',
        'sub_category',
        'sub_category_code',
        'credit_score_required',
        'has_child_product',
        'lead_fields',
        'status',
        'logo'


    ];
     protected $casts = [
        'lead_fields' => 'array',
    ];

    public function category()
    {
        return $this->belongsTo(ProductCategory::class, 'product_category_id');
    }
}

