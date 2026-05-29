<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lms extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_category_id',
        'title',
        'duration',
        'file',
        'status',
    ];

    // User relationship (optional but recommended)
    public function ProductCategory()
    {
        return $this->belongsTo(ProductCategory::class);
    }
    public function timing()
{
    return $this->hasOne(Lmstiming::class, 'lms_id');
}

// Accessor for category_name
public function getCategoryNameAttribute()
{
    return $this->timing->category ?? null;
}

}
