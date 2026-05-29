<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ProductValidation{
    public static function validateProduct(Request $request){
        $rules=[
            'product_category' => 'required|string|max:255',
            'product_category_code' => 'required|string|max:100|unique:product_categories,product_category_code',
            'status' => 'boolean'
        ];
        $message=[
            'product_category.required' => 'Product category is required',
            'product_category.string' => 'Product category must be a string',
            'product_category.max' => 'Product category must not exceed 255 characters',
            'product_category_code.required' => 'Product category code is required',
            'product_category_code.string' => 'Product category code must be a string',
            'product_category_code.max' => 'Product category code must not exceed 100 characters',
            'product_category_code.unique' => 'Product category code must be unique',
            'status.boolean' => 'Status must be a boolean value',
        ];
        $validator = Validator::make($request->all(),$rules,$message);
        if ($validator->fails()) {
            return $validator->errors()->first();
        }
        return true;
    }

    public static function validateProductUpdate(Request $request, $id){
        $rules=[
            'product_category' => 'required|string|max:255',
            'product_category_code' => 'required|string|max:100|unique:product_categories,product_category_code,' . $id,
            'status' => 'boolean'
        ];
        $message=[
            'product_category.required' => 'Product category is required',
            'product_category.string' => 'Product category must be a string',
            'product_category.max' => 'Product category must not exceed 255 characters',
            'product_category_code.required' => 'Product category code is required',
            'product_category_code.string' => 'Product category code must be a string',
            'product_category_code.max' => 'Product category code must not exceed 100 characters',
            'product_category_code.unique' => 'Product category code must be unique',
            'status.boolean' => 'Status must be a boolean value',
        ];
        $validator = Validator::make($request->all(),$rules,$message);
        if ($validator->fails()) {
            return $validator->errors()->first();
        }
        return true;
    }

    public static function validateSubCategory(Request $request){
        $rules = [
            'product_category_id' => 'required|exists:product_categories,id',
            'sub_category' => 'required|string|max:255',
            'sub_category_code' => 'required|string|max:50|unique:product_sub_categories,sub_category_code',
            'credit_score_required' => 'required|in:required,not_required',
            'has_child_product' => 'required|in:yes,no',
            'status' => 'required|in:active,inactive',
            'lead_fields'=>'nullable|array',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ];

        $message = [
            'product_category_id.required' => 'Product category ID is required',
            'product_category_id.exists' => 'Selected product category does not exist',
            'sub_category.required' => 'Sub category is required',
            'sub_category.string' => 'Sub category must be a string',
            'sub_category.max' => 'Sub category must not exceed 255 characters',
            'sub_category_code.required' => 'Sub category code is required',
            'sub_category_code.string' => 'Sub category code must be a string',
            'sub_category_code.max' => 'Sub category code must not exceed 50 characters',
            'sub_category_code.unique' => 'Sub category code must be unique',
            'credit_score_required.required' => 'Credit score requirement field is required',
            'credit_score_required.in' => 'Credit score requirement must be either required or not_required',
            'has_child_product.required' => 'Has child product field is required',
            'has_child_product.in' => 'Has child product must be either yes or no',
            'status.required' => 'Status is required',
            'status.in' => 'Status must be either active or inactive',
        ];

        $validator = Validator::make($request->all(), $rules, $message);
        if ($validator->fails()) {
            return $validator->errors()->first();
        }
        return true;
    }

    public static function validateSubCategoryUpdate(Request $request, $id){
        $rules = [
            'product_category_id' => 'required|exists:product_categories,id',
            'sub_category' => 'required|string|max:255',
            'sub_category_code' => 'required|string|max:50|unique:product_sub_categories,sub_category_code,' . $id,
            'credit_score_required' => 'required|in:required,not_required',
            'has_child_product' => 'required|in:yes,no',
            'lead_fields'=>'nullable|array',
            'status' => 'required|in:active,inactive',
        ];

        $message = [
            'product_category_id.required' => 'Product category ID is required',
            'product_category_id.exists' => 'Selected product category does not exist',
            'sub_category.required' => 'Sub category is required',
            'sub_category.string' => 'Sub category must be a string',
            'sub_category.max' => 'Sub category must not exceed 255 characters',
            'sub_category_code.required' => 'Sub category code is required',
            'sub_category_code.string' => 'Sub category code must be a string',
            'sub_category_code.max' => 'Sub category code must not exceed 50 characters',
            'sub_category_code.unique' => 'Sub category code must be unique',
            'credit_score_required.required' => 'Credit score requirement field is required',
            'credit_score_required.in' => 'Credit score requirement must be either required or not_required',
            'has_child_product.required' => 'Has child product field is required',
            'has_child_product.in' => 'Has child product must be either yes or no',
            'status.required' => 'Status is required',
            'status.in' => 'Status must be either active or inactive',
        ];

        $validator = Validator::make($request->all(), $rules, $message);
        if ($validator->fails()) {
            return $validator->errors()->first();
        }
        return true;
    }
}
