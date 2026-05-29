<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class Transaction
{
    public static function UserTransaction(Request $request)
    {
        $rules = [
            'user_id' => 'required|exists:users,id',
            'transaction_nature' => 'required|in:1,2', // 1: Credit, 2: Debit
            'transaction_type'   => 'required|in:1,2,3,4,5', // 1: Refund, 2: Deduction, 3: Incentive, 4: Commission, 5: Payout
            'balance' => 'required|numeric|min:0.01',
            'transaction_remark' => 'required|string|max:255',
        ];

        $messages = [
            'user_id.required' => 'User ID is required.',
            'user_id.exists' => 'User not found.',
            'transaction_nature.required' => 'Transaction nature is required.',
            'transaction_nature.in' => 'Transaction nature must be 1 (Credit) or 2 (Debit).',
            'transaction_type.required' => 'Transaction type is required.',
            'transaction_type.in' => 'Transaction type must be 1 (Refund), 2 (Deduction), 3 (Incentive), 4 (Commission), or 5 (Payout).',
            'balance.required' => 'Balance is required.',
            'balance.numeric' => 'Balance must be a number.',
            'balance.min' => 'Balance must be greater than 0.',
            'transaction_remark.required' => 'Transaction remark is required.',
            'transaction_remark.string' => 'Transaction remark must be a valid string.',
            'transaction_remark.max' => 'Transaction remark cannot exceed 255 characters.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function PayoutTransaction(Request $request)
    {
        $rules = [
            'bank_name'     => 'required|string|max:255',
            'ifsc_code'     => 'required|string|max:11',
            'bank_account' => 'required|string|min_digits:10|max_digits:20',
            'amount'        => 'required|numeric|min:1',
            'remarks'       => 'nullable|string|max:255',
        ];

        $messages = [
            'bank_name.required'        => 'Bank name is required.',
            'bank_name.string'          => 'Bank name must be a string.',
            'bank_name.max'             => 'Bank name must not exceed 255 characters.',

            'ifsc_code.required'        => 'IFSC code is required.',
            'ifsc_code.string'          => 'IFSC code must be a string.',
            'ifsc_code.max'             => 'IFSC code must not exceed 11 characters.',

            'bank_account.required'     => 'Account number is required.',
            'bank_account.string'       => 'Account number must be a string.',
            'bank_account.min_digits'   => 'Account number must be at least 10 digits.',
            'bank_account.max_digits'   => 'Account number cannot exceed 20 digits.',
            'bank_account.unique'       => 'This account number is already registered.',

            'amount.required'           => 'Amount is required.',
            'amount.numeric'            => 'Amount must be a numeric value.',
            'amount.min'                => 'Amount must be at least 1.',

            'remarks.string'            => 'Remarks must be a string.',
            'remarks.max'               => 'Remarks must not exceed 255 characters.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return $validator->validated();
    }
}
