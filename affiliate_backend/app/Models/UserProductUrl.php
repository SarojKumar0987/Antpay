<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class UserProductUrl extends Model
{
    use HasFactory;
use Notifiable;
    protected $table = 'user_product_urls';

    protected $fillable = [
        'user_id',
        'product_category_id',
        'product_sub_category_id',
        'product_id',
        'portal_url',
        'portal_username',
        'portal_password',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function productCategory()
    {
        return $this->belongsTo(ProductCategory::class, 'product_category_id');
    }

    public function productSubCategory()
    {
        return $this->belongsTo(ProductSubCategory::class, 'product_sub_category_id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
