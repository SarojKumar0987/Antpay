<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Enquiry extends Model
{
    protected $fillable = ['email', 'phone', 'name', 'pincode'];
    protected $table = 'enquiry';
}
