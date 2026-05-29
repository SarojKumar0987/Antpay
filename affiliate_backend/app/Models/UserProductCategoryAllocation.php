<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class UserProductCategoryAllocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'allocated_product_categories',
        'remarks',
        'assigned_by',
        'user_details',
    ];

    protected $casts = [
        'allocated_product_categories' => 'array',
        'user_details' => 'array',
    ];


    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
    public function assignedBy()
    {
        return $this->belongsTo(Admin::class, 'assigned_by');
    }

    public function productCategories()
    {
        return $this->belongsToMany(ProductCategory::class, 'user_product_category_allocation', 'allocation_id', 'category_id');
    }
}
