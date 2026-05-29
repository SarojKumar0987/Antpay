<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;


class LeadValidation
{
    public static function LeadRegisterPhone(Request $request)
    {
        $phone = preg_replace('/^\+91/', '', $request->phone);

        $request->merge(['phone' => $phone]);

        $rules = [
            'phone' => 'required|digits:10',
            'product_category_id' => 'required|exists:product_categories,id',
            'product_sub_category_id' => 'required|exists:product_sub_categories,id',
            'email' => 'required|email',
            'name' => 'required|string|max:255',
            'pan_no' => 'required|string|size:10',
            'company_name' => 'required|string|max:255',
            'address' => 'required|string',
            'pin_code' => 'required|string|max:10',
            'employment_status' => 'required|string',
            'monthly_income' => 'required|numeric',
            'city' => 'required|string',
            'state' => 'required|string',
            'lead_fields' =>'nullable|array'
        ];

        $messages = [
            'phone.required' => 'Phone number is required.',
            'phone.numeric' => 'Phone number must contain only numbers.',
            'phone.digits' => 'Phone number must be 10 digits.',
            'product_category_id.required' => 'Product category is required.',
            'product_category_id.exists' => 'Selected product category is invalid.',
            'product_sub_category_id.required' => 'Product sub-category is required.',
            'product_sub_category_id.exists' => 'Selected product sub-category is invalid.',
            'email.required' => 'Email is required.',
            'email.email' => 'Email must be a valid email address.',
            'name.required' => 'Name is required.',
            'pan_no.required' => 'PAN number is required.',
            'pan_no.string' => 'PAN number must be a string.',
            'company_name.required' => 'Company name is required.',
            'address.required' => 'Address is required.',
            'pin_code.required' => 'Pin code is required.',
            'employment_status.required' => 'Employment status is required.',
            'monthly_income.required' => 'Monthly income is required.',
            'city.required' => 'City is required.',
            'state.required' => 'State is required.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function LeadRegisterVerify(Request $request)
    {
        $rules = [
            'phone' => 'required|numeric|digits:10',
            'otp' => 'required|numeric|digits:6',
        ];

        $messages = [
            'phone.required' => 'Phone number is required.',
            'phone.numeric' => 'Phone number must be numeric.',
            'phone.digits' => 'Phone number must be exactly 10 digits.',
            'otp.required' => 'OTP is required.',
            'otp.numeric' => 'OTP must be numeric.',
            'otp.digits' => 'OTP must be exactly 6 digits.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
