<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PhoneRequest extends Model
{
    protected $table='phone_request';
    protected $fillable = ['user_id', 'lead_id', 'role_type', 'admin_id', 'reason'];

    public function user(){
        return $this->belongsTo(User::class);
    }

    public function lead(){
        return $this->belongsTo(Leads::class);
    }
    public function Admin(){
        return $this->belongsTo(Admin::class);
    }
}
