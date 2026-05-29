<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;



class AuthValidation
{
    public static function validatePhone(Request $request)
    {
        // Normalize phone by removing +91 if present
        $phone = preg_replace('/^\+91/', '', $request->phone);

        $request->merge(['phone' => $phone]);

        $rules = [
            'phone' => 'required|digits:10',
            'RoleType' => 'required|in:1,2',
        ];

        $messages = [
            'phone.required' => 'Phone number is required.',
            'phone.digits'   => 'Phone number must be exactly 10 digits (after +91).',
            'RoleType.required' => 'Role type is required.',
            'RoleType.in'       => 'Role type must be 1 or 2.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
    public static function validateOTP(Request $request)
    {
        // Normalize phone: remove "+91" if present
        $normalizedPhone = preg_replace('/^\+91/', '', $request->phone);

        // Merge normalized phone back into request
        $request->merge(['phone' => $normalizedPhone]);

        $rules = [
            'phone'     => 'required|digits:10',
            'otp'       => 'required|numeric|digits:6',
            'RoleType'  => 'required|in:1,2',
        ];

        $messages = [
            'phone.required' => 'Phone number is required.',
            'phone.digits'   => 'Phone number must be exactly 10 digits (after +91).',
            'otp.required'   => 'OTP is required.',
            'otp.numeric'    => 'OTP must be numeric.',
            'otp.digits'     => 'OTP must be exactly 6 digits.',
            'RoleType.required' => 'Role type is required.',
            'RoleType.in'       => 'Role type must be 1 or 2.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
    public static function Login(Request $request)
    {
        $rules = [
            'email' => 'required|email',
            'password' => 'required|string|min:6',
        ];

        $messages = [
            'email.required' => 'Email is required.',
            'email.email'    => 'Email must be a valid email address.',
            'password.required' => 'Password is required.',
            'password.string'   => 'Password must be a string.',
            'password.min'      => 'Password must be at least 6 characters long.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
    public static function UserRegister(Request $request)
    {
        $phone = preg_replace('/^\+91/', '', $request->phone);

        $request->merge(['phone' => $phone]);

        $rules = [
            'phone' => 'required|digits:10|exists:users,phone',
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'buddy_type' => 'required|in:1,2',
            'gender' => 'required|in:Male,Female,Other',
            'dob_or_incorporation' => 'required|date',
            'gst_details' => 'nullable|string|max:20',
            'aadhaar_number' => 'required|digits:12',
            'pan_number' => 'required|string|size:10|regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/',
            'address_proof' => 'required|file|mimes:jpg,jpeg,png,pdf|max:2048',
            'identity_proof' => 'required|file|mimes:jpg,jpeg,png,pdf|max:2048',
            'profile_logo' => 'required|file|image|mimes:jpg,jpeg,png|max:2048',
            'address_line' => 'required|string|max:255',
            'state' => 'required|string|max:100',
            'city' => 'required|string|max:100',
            'pincode' => 'required|string|digits:6',
        ];
        $messages = [
            'phone.required' => 'Phone number is required.',
            'phone.numeric' => 'Phone number must be numeric.',
            'phone.digits' => 'Phone number must be exactly 10 digits.',
            'phone.exists' => 'Phone number is not registered.',
            'full_name.required' => 'Full name is required.',
            'full_name.string' => 'Full name must be text.',
            'full_name.max' => 'Full name cannot exceed 255 characters.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please enter a valid email address.',
            'email.max' => 'Email cannot exceed 255 characters.',
            'email.unique' => 'This email is already registered.',
            'buddy_type.required' => 'User type is required.',
            'buddy_type.in' => 'Invalid user type selected.',
            'gender.required' => 'Gender is required.',
            'gender.in' => 'Gender must be Male, Female, or Other.',
            'dob_or_incorporation.required' => 'Date of birth/incorporation is required.',
            'dob_or_incorporation.date' => 'Please enter a valid date.',
            'gst_details.max' => 'GST details must not exceed 20 characters.',
            'aadhaar_number.required' => 'Aadhaar number is required.',
            'aadhaar_number.digits' => 'Aadhaar number must be exactly 12 digits.',
            'pan_number.required' => 'PAN number is required.',
            'pan_number.size' => 'PAN number must be exactly 10 characters.',
            'pan_number.regex' => 'Invalid PAN number format. Example: ABCDE1234F.',
            'address_proof.required' => 'Address proof is required.',
            'address_proof.file' => 'Address proof must be a file.',
            'address_proof.mimes' => 'Address proof must be jpg, jpeg, png, or pdf.',
            'address_proof.max' => 'Address proof must not exceed 2MB.',
            'identity_proof.required' => 'Identity proof is required.',
            'identity_proof.file' => 'Identity proof must be a file.',
            'identity_proof.mimes' => 'Identity proof must be jpg, jpeg, png, or pdf.',
            'identity_proof.max' => 'Identity proof must not exceed 2MB.',
            'profile_logo.required' => 'Profile logo is required.',
            'profile_logo.file' => 'Profile logo must be an image file.',
            'profile_logo.image' => 'Profile logo must be an image.',
            'profile_logo.mimes' => 'Profile logo must be jpg, jpeg, or png.',
            'profile_logo.max' => 'Profile logo must not exceed 2MB.',
            'address_line.required' => 'Address is required.',
            'address_line.max' => 'Address cannot exceed 255 characters.',
            'state.required' => 'State is required.',
            'state.max' => 'State name cannot exceed 100 characters.',
            'city.required' => 'City is required.',
            'city.max' => 'City name cannot exceed 100 characters.',
            'pincode.required' => 'Pincode is required.',
            'pincode.digits' => 'Pincode must be exactly 6 digits.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function LoginVerify(Request $request)
    {
        $rules = [
            'email' => 'required|email',
            'otp' => 'required|string|min:6',
        ];

        $messages = [
            'email.required' => 'Email is required.',
            'email.email'    => 'Email must be a valid email address.',
            'otp.required' => 'OTP is required.',
            'otp.string'   => 'OTP must be a string.',
            'otp.min'      => 'OTP must be at least 6 characters long.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }
        return true;
    }

    public static function AdminStore(Request $request)
    {
        $rules = [
            'full_name'    => 'required|string|max:255',
            'email'        => 'required|email|unique:admins,email',
            'phone'        => 'required|string|unique:admins,phone',
            'role'         => 'required|in:1,2,3',
            'gender'       => 'required|in:Male,Female,Other',
            'designation'  => 'required|string|max:255',
            'department'   => 'required|string|max:255',
            'employee_id'  => 'required|string|unique:admins,employee_id',
        ];
        $message = [
            'full_name.required' => 'Full name is required.',
            'full_name.string' => 'Full name must be text.',
            'full_name.max' => 'Full name cannot exceed 255 characters.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please enter a valid email address.',
            'email.unique' => 'This email is already registered.',
            'phone.required' => 'Phone number is required.',
            'phone.string' => 'Phone number must be a string.',
            'phone.unique' => 'This phone number is already registered.',
            'role.required' => 'Role is required.',
            'role.in' => 'Invalid role selected.',
            'gender.required' => 'Gender is required.',
            'gender.in' => 'Gender must be Male, Female, or Other.',
            'designation.required' => 'Designation is required.',
            'designation.string' => 'Designation must be text.',
            'designation.max' => 'Designation cannot exceed 255 characters.',
            'department.required' => 'Department is required.',
            'department.string' => 'Department must be text.',
            'department.max' => 'Department cannot exceed 255 characters.',
            'employee_id.required' => 'Employee ID is required.',
            'employee_id.string' => 'Employee ID must be a string.',
            'employee_id.unique' => 'This Employee ID is already in use.',
        ];
        $validator = Validator::make($request->all(), $rules, $message);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }

    public static function Store(Request $request)
    {
        // Base validation rules
        $rules = [
            'full_name' => 'required|string|max:255',
            'phone' => 'required|digits:10|unique:users,phone',
            'buddy_type' => 'required|in:1,2,3',
            'email' => 'required|email|unique:users,email',
            'pan_number' => 'required|string|size:10|regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/',
            'dob_or_incorporation' => 'required|date',
            'gst_details' => 'nullable|string|max:255',
            'aadhaar_number' => 'required|digits:12',
            'address_proof' => 'required|mimes:jpeg,jpg,png,pdf|max:2048',
            'identity_proof' => 'required|mimes:jpeg,jpg,png,pdf|max:2048',
            'profile_logo' => 'required|mimes:jpeg,jpg,png|max:1024',
            'address_line' => 'required|string|max:255',
            'state' => 'required|string|max:100',
            'city' => 'required|string|max:100',
            'pincode' => 'required|digits:6',
            'gender' => 'nullable|in:male,female,other',
        ];

        if ($request->buddy_type == 3) {
            $rules['parent_id'] = 'required|exists:users,id';
        }

        $messages = [
            'full_name.required' => 'Full name is required.',
            'phone.required' => 'Phone number is required.',
            'phone.unique' => 'This phone number is already registered.',
            'phone.digits' => 'Phone number must be 10 digits.',
            'buddy_type.required' => 'User type is required.',
            'buddy_type.in' => 'Invalid user type selected.',
            'parent_id.required' => 'Parent is required for this user type.',
            'parent_id.exists' => 'Selected parent user does not exist.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please enter a valid email address.',
            'email.unique' => 'This email is already registered.',
            'pan_number.required' => 'PAN number is required.',
            'pan_number.size' => 'PAN number must be exactly 10 characters.',
            'pan_number.regex' => 'Invalid PAN format. Example: ABCDE1234F.',
            'dob_or_incorporation.required' => 'Date of Birth/Incorporation is required.',
            'dob_or_incorporation.date' => 'Enter a valid date.',
            'gst_details.max' => 'GST details cannot exceed 255 characters.',
            'aadhaar_number.required' => 'Aadhaar number is required.',
            'aadhaar_number.digits' => 'Aadhaar number must be exactly 12 digits.',
            'address_proof.required' => 'Address proof is required.',
            'address_proof.mimes' => 'Address proof must be jpeg, jpg, png, or pdf.',
            'address_proof.max' => 'Address proof cannot exceed 2MB.',
            'identity_proof.required' => 'Identity proof is required.',
            'identity_proof.mimes' => 'Identity proof must be jpeg, jpg, png, or pdf.',
            'identity_proof.max' => 'Identity proof cannot exceed 2MB.',
            'profile_logo.required' => 'Profile logo is required.',
            'profile_logo.mimes' => 'Profile logo must be jpeg, jpg, or png.',
            'profile_logo.max' => 'Profile logo cannot exceed 1MB.',
            'address_line.required' => 'Address line is required.',
            'state.required' => 'State is required.',
            'city.required' => 'City is required.',
            'pincode.required' => 'Pincode is required.',
            'pincode.digits' => 'Pincode must be a 6-digit number.',
            'gender.in' => 'Gender must be male, female, or other.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first()
            ], 400);
        }

        return true;
    }


    public static function ChangePassword(Request $request)
    {
        $rules = [
            'current_password' => ['required', 'string'],
            'new_password' => [
                'required',
                'string',
                'min:6',
                'max:24',
                'different:current_password',
                function ($attribute, $value, $fail) {
                    $complexity = 0;
                    if (preg_match('/[A-Z]/', $value)) $complexity++;
                    if (preg_match('/[a-z]/', $value)) $complexity++;
                    if (preg_match('/[0-9]/', $value)) $complexity++;
                    if (preg_match('/[^A-Za-z0-9]/', $value)) $complexity++;
                    if ($complexity < 3) {
                        $fail('Use 6-24 characters with 3 character types (A-Z, a-z, 0-9, or symbols).');
                    }
                }
            ],
            'new_password_confirmation' => ['required', 'string', 'same:new_password'],
        ];
        $message = [
            'current_password.required' => 'Current password is required.',
            'current_password.string' => 'Current password must be text.',
            'new_password.required' => 'New password is required.',
            'new_password.string' => 'New password must be text.',
            'new_password.min' => 'New password must be at least 6 characters.',
            'new_password.max' => 'New password cannot exceed 24 characters.',
            'new_password.different' => 'New password must be different from current password.',
            'new_password_confirmation.required' => 'Password confirmation is required.',
            'new_password_confirmation.string' => 'Password confirmation must be text.',
            'new_password_confirmation.same' => 'Password confirmation must match new password.',
        ];
        $validator = Validator::make($request->all(), $rules, $message);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
    public static function StoreLead(Request $request)
    {
        $rules = [
            'service_product'   => 'required|string|max:191',
            'email_id'          => 'required|email|max:191',
            'pan_no'            => 'required|string|max:10',
            'company_name'      => 'required|string|max:191',
            'address'           => 'required|string|max:255',
            'pin_code'          => 'required|string|max:10',
            'client_name'       => 'required|string|max:191',
            'employment_status' => 'required|string|max:191',
            'monthly_income'    => 'required|numeric|min:0',
            'city'              => 'required|string|max:191',
            'phone'             => 'required|numeric|digits:10',
            "state"             =>   'required|string|max:191',
        ];
        $message = [
            'service_product.required' => 'Service product is required.',
            'service_product.string' => 'Service product must be text.',
            'service_product.max' => 'Service product cannot exceed 191 characters.',
            'email_id.required' => 'Email ID is required.',
            'email_id.email' => 'Please enter a valid email address.',
            'email_id.max' => 'Email ID cannot exceed 191 characters.',
            'pan_no.required' => 'PAN number is required.',
            'pan_no.string' => 'PAN number must be text.',
            'pan_no.max' => 'PAN number cannot exceed 10 characters.',
            'company_name.required' => 'Company name is required.',
            'company_name.string' => 'Company name must be text.',
            'company_name.max' => 'Company name cannot exceed 191 characters.',
            'address.required' => 'Address is required.',
            'address.string' => 'Address must be text.',
            'address.max' => 'Address cannot exceed 255 characters.',
            'pin_code.required' => 'Pin code is required.',
            'pin_code.string' => 'Pin code must be text.',
            'pin_code.max' => 'Pin code cannot exceed 10 characters.',
            'client_name.required' => 'Client name is required.',
            'client_name.string' => 'Client name must be text.',
            'client_name.max' => 'Client name cannot exceed 191 characters.',
            'employment_status.required' => 'Employment status is required.',
            'employment_status.string' => 'Employment status must be text.',
            'employment_status.max' => 'Employment status cannot exceed 191 characters.',
            'monthly_income.required' => 'Monthly income is required.',
            'monthly_income.numeric' => 'Monthly income must be a number.',
            'monthly_income.min' => 'Monthly income must be at least 0.',
            'city.required' => 'City is required.',
            'city.string' => 'City must be text.',
            'city.max' => 'City cannot exceed 191 characters.',
            'phone.required' => 'Contact number is required.',
            'phone.numeric' => 'Contact number must be numeric.',
            'phone.digits' => 'Contact number must be exactly 10 digits.',
            'state.required' => 'State is required.',
            'state.string' => 'State must be text.',
            'state.max' => 'State cannot exceed 191 characters.',
        ];
        $validator = Validator::make($request->all(), $rules, $message);
        if ($validator->fails()) {
            return $validator->errors()->first();
        }
        return true;
    }
    public static function AdminUpdate(Request $request, $id)
    {
        $rules = [
            'full_name' => 'string|max:255',
            'email' => 'email|unique:admins,email,' . $id,
            'phone' => 'numeric|digits:10|unique:admins,phone,' . $id,
            'profile_image' => 'file|mimes:jpg,jpeg,png,pdf|max:2048',
        ];
        $message = [
            'full_name.required' => 'Full name is required.',
            'full_name.string' => 'Full name must be text.',
            'full_name.max' => 'Full name cannot exceed 255 characters.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please enter a valid email address.',
            'email.unique' => 'This email is already registered.',
            'phone.required' => 'Phone number is required.',
            'phone.string' => 'Phone number must be a string.',
            'phone.unique' => 'This phone number is already registered.',
            'profile_image.file' => 'Profile must be a file.',
            'profile_image.mimes' => 'Profile must be a jpg, jpeg, png, or pdf.',
            'profile_image.max' => 'Profile must not exceed 2048 kilobytes.',
        ];
        $validator = Validator::make($request->all(), $rules, $message);
        if ($validator->fails()) {
            return $validator->errors()->first();
        }
        return true;
    }

    public static function UserStore(Request $request)
    {
        $rules = [
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'phone' => 'required|numeric|digits:10|unique:users,phone',
            'gender' => 'required|in:Male,Female,Other',
            'dob_or_incorporation' => 'required|date',
            'gst_details' => 'nullable|string|max:20',
            'aadhaar_number' => 'required|digits:12',
            'pan_number' => 'required|string|size:10|regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/',
            'address_proof' => 'required|file|mimes:jpg,jpeg,png,pdf|max:2048',
            'identity_proof' => 'required|file|mimes:jpg,jpeg,png,pdf|max:2048',
            'profile_logo' => 'required|file|image|mimes:jpg,jpeg,png|max:2048',
            'address_line' => 'required|string|max:255',
            'state' => 'required|string|max:100',
            'city' => 'required|string|max:100',
            'pincode' => 'required|string|digits:6',
        ];
        $messages = [
            'phone.required' => 'Phone number is required.',
            'phone.numeric' => 'Phone number must be numeric.',
            'phone.digits' => 'Phone number must be exactly 10 digits.',
            'phone.exists' => 'Phone number is not registered.',
            'full_name.required' => 'Full name is required.',
            'full_name.string' => 'Full name must be text.',
            'full_name.max' => 'Full name cannot exceed 255 characters.',
            'email.required' => 'Email is required.',
            'email.email' => 'Please enter a valid email address.',
            'email.max' => 'Email cannot exceed 255 characters.',
            'email.unique' => 'This email is already registered.',
            'gender.required' => 'Gender is required.',
            'gender.in' => 'Gender must be Male, Female, or Other.',
            'dob_or_incorporation.required' => 'Date of birth/incorporation is required.',
            'dob_or_incorporation.date' => 'Please enter a valid date.',
            'gst_details.max' => 'GST details must not exceed 20 characters.',
            'aadhaar_number.required' => 'Aadhaar number is required.',
            'aadhaar_number.digits' => 'Aadhaar number must be exactly 12 digits.',
            'pan_number.required' => 'PAN number is required.',
            'pan_number.size' => 'PAN number must be exactly 10 characters.',
            'pan_number.regex' => 'Invalid PAN number format. Example: ABCDE1234F.',
            'address_proof.required' => 'Address proof is required.',
            'address_proof.file' => 'Address proof must be a file.',
            'address_proof.mimes' => 'Address proof must be jpg, jpeg, png, or pdf.',
            'address_proof.max' => 'Address proof must not exceed 2MB.',
            'identity_proof.required' => 'Identity proof is required.',
            'identity_proof.file' => 'Identity proof must be a file.',
            'identity_proof.mimes' => 'Identity proof must be jpg, jpeg, png, or pdf.',
            'identity_proof.max' => 'Identity proof must not exceed 2MB.',
            'profile_logo.required' => 'Profile logo is required.',
            'profile_logo.file' => 'Profile logo must be an image file.',
            'profile_logo.image' => 'Profile logo must be an image.',
            'profile_logo.mimes' => 'Profile logo must be jpg, jpeg, or png.',
            'profile_logo.max' => 'Profile logo must not exceed 2MB.',
            'address_line.required' => 'Address is required.',
            'address_line.max' => 'Address cannot exceed 255 characters.',
            'state.required' => 'State is required.',
            'state.max' => 'State name cannot exceed 100 characters.',
            'city.required' => 'City is required.',
            'city.max' => 'City name cannot exceed 100 characters.',
            'pincode.required' => 'Pincode is required.',
            'pincode.digits' => 'Pincode must be exactly 6 digits.',
        ];

        $validator = Validator::make($request->all(), $rules, $messages);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        return true;
    }
}
