<?php

namespace App\Models;

use Illuminate\Notifications\Notifiable;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Leads extends Model
{
    use HasFactory;
    use Notifiable;

    protected $fillable = [
        'user_id',
        'product_category_id',
        'product_sub_category_id',
        'name',
        'email',
        'pan_no',
        'company_name',
        'address',
        'pin_code',
        'phone',
        'employment_status',
        'monthly_income',
        'city',
        'state',
        'is_verified',
        'otp',
        'otp_expires_at',
        'eligibility_status',
        'eligibility_remark',
        'application_remark',
        'application_status',
        'lead_fields',
    ];

    protected $casts = [
        'monthly_income' => 'decimal:2',
        'is_verified' => 'boolean',
        'otp_expires_at' => 'datetime',
        'lead_fields' => 'array',
    ];

    // Relationships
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

    public function additionalData()
    {
        return $this->hasMany(LeadAdditional::class, 'lead_id');
    }
}
