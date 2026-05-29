<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Models\Product;
use App\Models\Leads;
use App\Models\User;

class LeadAdditionalData
{
    public static function validateLeadAdditionalData(Request $request)
    {
        $rules = [
            'lead_id' => 'required|exists:leads,id',
            'product_id' => 'required|exists:products,id',
            'additional_data' => 'nullable|array',
            'transaction_status' => 'nullable|in:1,2,3,4,5',
            'transaction_remark' => 'nullable|string',
        ];

        $messages = [
            'lead_id.required' => 'Lead ID is required.',
            'lead_id.exists' => 'Lead ID does not exist.',
            'product_id.required' => 'Product ID is required.',
            'product_id.exists' => 'Product ID does not exist.',
            'additional_data.required' => 'Additional data is required.',
            'additional_data.array' => 'Additional data must be an array.',
            'transaction_status.in' => 'Invalid transaction status.',
            'transaction_remark.string' => 'Transaction remark must be a string.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }
        return true;
    }
    public static function validateCustomFields($product, $request)
    {
        if (is_null($product->custom_fields) || !is_array($product->custom_fields)) {
            return [];
        }

        $customRules = [];
        $customMessages = [];

        foreach ($product->custom_fields as $field => $rules) {
            $fieldKey = "additional_data.$field";

            if (!is_array($rules)) continue;

            if (!empty($rules['required'])) {
                $customRules[$fieldKey] = 'required';
                $customMessages["$fieldKey.required"] = ucfirst($field) . ' is required.';
            }

            if (isset($rules['type'])) {
                switch ($rules['type']) {
                    case 'string':
                    case 'text':
                        $customRules[$fieldKey] = ($customRules[$fieldKey] ?? '') . '|string';
                        $customMessages["$fieldKey.string"] = ucfirst($field) . ' must be a string.';
                        break;
                    case 'numeric':
                        $customRules[$fieldKey] = ($customRules[$fieldKey] ?? '') . '|numeric';
                        $customMessages["$fieldKey.numeric"] = ucfirst($field) . ' must be numeric.';
                        break;
                    case 'boolean':
                        $customRules[$fieldKey] = ($customRules[$fieldKey] ?? '') . '|boolean';
                        $customMessages["$fieldKey.boolean"] = ucfirst($field) . ' must be true or false.';
                        break;
                    case 'date':
                        $customRules[$fieldKey] = ($customRules[$fieldKey] ?? '') . '|date';
                        $customMessages["$fieldKey.date"] = ucfirst($field) . ' must be a valid date.';
                        break;
                }
            }
        }

        $validator = Validator::make($request->all(), $customRules, $customMessages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
