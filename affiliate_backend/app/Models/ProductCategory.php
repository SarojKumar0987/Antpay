<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;

class ProductCategory extends Model
{
    use HasFactory;
use Notifiable;
    protected $fillable = [
        'product_category',
        'product_category_code',
        'status',
    ];

    public function leads()
    {
        return $this->hasMany(Leads::class);
    }
}
