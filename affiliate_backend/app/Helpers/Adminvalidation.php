<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;



class Adminvalidation
{
    public static function Userlisting(Request $request){
        $rules = [
            'user_type' => 'in:1,2,3',
        ];

        $messages = [
            'user_type.in' => 'User type must be either 1, 2, or 3.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}