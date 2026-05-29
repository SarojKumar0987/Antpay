<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;


class BankValidation
{
    public static function BankAccount(Request $request)
    {
        $rules = [
            'bank_name' => 'required|string|max:255',
            'ifsc' => 'required|string|max:11',
            'account_number' => 'required|min_digits:10|max_digits:20|unique:user_bank_accounts',
        ];
        $message = [
            'bank_name.required' => 'Bank name is required.',
            'bank_name.string' => 'Bank name must be text.',
            'bank_name.max' => 'Bank name cannot exceed 255 characters.',
            'ifsc.required' => 'IFSC code is required.',
            'ifsc.string' => 'IFSC code must be text.',
            'ifsc.max' => 'IFSC code cannot exceed 11 characters.',
            'account_number.required' => 'Account number is required.',
            'account_number.numeric' => 'Account number must be numeric.',
            'account_number.min_digits' => 'Account number must be at least 10 digits.',
            'account_number.max_digits' => 'Account number may not be greater than 20 digits.',
        ];
        $validator = Validator::make($request->all(), $rules, $message);
        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
    public static function Userindex(Request $request)
    {
        $rules = [
            'page' => 'nullable|integer|min:1',
            'start_date' => 'nullable|date_format:Y-m-d',
            'end_date' => 'nullable|date_format:Y-m-d',
            'transaction_nature' => 'nullable|in:1,2',
        ];
        $message = [
            'page.integer' => 'Page must be an integer.',
            'page.min' => 'Page must be at least 1.',
            'start_date.date_format' => 'Start date must be in the format Y-m-d.',
            'end_date.date_format' => 'End date must be in the format Y-m-d.',
            'end_date.after_or_equal' => 'End date must be after or equal to start date.',
            'start_date.before_or_equal' => 'Start date must be before or equal to end date.',
        ];
        $validator = Validator::make($request->all(), $rules, $message);
        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
