<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class LoneValidation
{
    public static function Processed(Request $request)
    {
        $rules = [
            'product_category_id' => 'required|integer',
            'name'                => 'required|string|max:255',
            'mobile'              => 'required|string|max:10',
            'email'               => 'required|email|max:255',
            'pincode'             => 'required|string|max:6',
            'loanAmount'          => 'required|numeric|min:1',
        ];

        $messages = [
            'product_category_id.required' => 'Product category ID is required.',
            'name.required'                => 'Name is required.',
            'mobile.required'              => 'Mobile number is required.',
            'email.required'               => 'Email address is required.',
            'pincode.required'             => 'Pincode is required.',
            'loanAmount.required'          => 'Loan amount is required.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
