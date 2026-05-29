<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Tymon\JWTAuth\Facades\JWTAuth;
use Illuminate\Http\Request;
use App\Models\Admin;
use App\Models\User;
use Exception;
use Carbon\Carbon;
use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Hash;
use App\Helpers\AuthValidation;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use App\Models\PhoneRequest;

class AdminController extends Controller
{
    use ApiResponse;
    public function Dashboard()
    {
        try {
            $admin = auth('admin')->user();

            $admindata = Admin::where('id', $admin->id)->first();

            return $this->okResponse($admindata, 'Dashboard Data Retrieved Successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve dashboard data', 500);
        }
    }
    public function Logout(Request $request, $id)
    {
        try {
            $admin = auth('admin')->user();

            if (!$admin || $admin->id != $id) {
                return $this->unauthorizedResponse('Unauthorized logout attempt.');
            }

            JWTAuth::invalidate(JWTAuth::getToken());

            return $this->okResponse(
                ['admin_id' => $id],
                'Admin logged out successfully.'
            );
        } catch (Exception $e) {
            return $this->serverErrorResponse('Logout failed: ' . $e->getMessage());
        }
    }

    public function AdminStore(Request $request)
    {
        try {
            $loggedInAdmin = auth('admin')->user();

            if (!$loggedInAdmin || !in_array($loggedInAdmin->role, ['1', '2'])) {
                return $this->forbiddenResponse('Only role 1 or 2 admins can update.');
            }

            if ($loggedInAdmin->role == 2 && $request->role != 3) {
                return $this->forbiddenResponse('Role 2 admins can only create Role 3 admins.');
            }

            try {
                $cleanDateString = preg_replace('/\s*\(.*\)$/', '', $request->date_of_joining); // remove (India Standard Time)
                $parsedDate = Carbon::parse($cleanDateString)->format('Y-m-d');
            } catch (Exception $e) {
                return $this->validationErrorResponse('Invalid date format for date_of_joining');
            }

            // First check for email and phone existence before full validation
            if (Admin::where('email', $request->email)->exists()) {
                return $this->validationErrorResponse('Email already exists');
            }

            if (Admin::where('phone', $request->phone)->exists()) {
                return $this->validationErrorResponse('Phone number already exists');
            }

            // Now perform the full validation
            $validationResult = AuthValidation::AdminStore($request);
            if ($validationResult !== true) {
                return $this->validationErrorResponse($validationResult);
            }

            $randomPassword = $this->generateStrongPassword(8);

            $emailContent = "Dear {$request->full_name},\n\n"
                . "You have been registered as an Admin user.\n\n"
                . "Login Credentials:\n"
                . "Email: {$request->email}\n"
                . "Phone: {$request->phone}\n"
                . "Temporary Password: {$randomPassword}\n\n"
                . "Please log in with your phone and change your password immediately.\n\n"
                . "Regards,\nYour Team";

            try {
                Mail::raw($emailContent, function ($message) use ($request) {
                    $message->to($request->email)
                        ->subject('Your Admin Login Details');
                });

                $newAdmin = new Admin();
                $newAdmin->full_name = $request->full_name;
                $newAdmin->email = $request->email;
                $newAdmin->phone = $request->phone;
                $newAdmin->password = Hash::make($randomPassword);
                $newAdmin->role = $request->role;
                $newAdmin->gender = $request->gender;
                $newAdmin->designation = $request->designation;
                $newAdmin->department = $request->department;
                $newAdmin->employee_id = $request->employee_id;
                $newAdmin->date_of_joining = $parsedDate;
                $newAdmin->parent_id = $loggedInAdmin->id;
                $newAdmin->secret_id = Str::uuid();
                $newAdmin->type_id = 2;
                $newAdmin->status = 'active';
                $newAdmin->save();

                return $this->okResponse([
                    'admin_id' => $newAdmin->id,
                    'email' => $newAdmin->email
                ], 'Admin Created and Email Sent Successfully');
            } catch (Exception $mailException) {
                return $this->serverErrorResponse('Failed to send email: ' . $mailException->getMessage());
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to create admin user: ' . $e->getMessage());
        }
    }

    public function getBuddyUsers()
    {
        try {
            $admin = auth('admin')->user();
            if (!$admin || !in_array($admin->role, ['1', '2'])) {
                return $this->unauthorizedResponse('Unauthorized access');
            }
            $buddy = User::where('buddy_type', 2)->select('id', 'full_name', 'phone')->get();

            if ($buddy->isEmpty()) {
                return $this->notFoundResponse('No Buddy Type 2 users found');
            }

            return $this->okResponse($buddy, 'Buddy 2 retrieved successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Error: ' . $e->getMessage());
        }
    }
    public function UserStore(Request $request)
    {
        try {
            $admin = auth('admin')->user();
            if (!$admin || !in_array($admin->role, ['1', '2'])) {
                return $this->unauthorizedResponse('Unauthorized access');
            }

            if (User::where('email', $request->email)->exists()) {
                return $this->validationErrorResponse('Email already exists');
            }

            if (User::where('phone', $request->phone)->exists()) {
                return $this->validationErrorResponse('Phone number already exists');
            }


            $validator = AuthValidation::Store($request);
            if ($validator !== true) {
                return $this->validationErrorResponse($validator);
            }

            $allowedFields = [
                'full_name',
                'email',
                'phone',
                'buddy_type',
                'dob_or_incorporation',
                'gst_details',
                'aadhaar_number',
                'pan_number',
                'address_proof',
                'identity_proof',
                'profile_logo',
                'address_line',
                'state',
                'city',
                'pincode',
                'gender',
                'parent_id'
            ];

            $unknownFields = array_diff(array_keys($request->all()), $allowedFields);
            if ($unknownFields) {
                return $this->badRequestResponse('Unknown fields: ' . implode(', ', $unknownFields));
            }

            $parentId = null;
            if ($request->buddy_type == 3) {
                $parentId = $request->parent_id;
                $validParent = User::where('id', $parentId)->where('buddy_type', 2)->exists();
                if (!$validParent) {
                    return $this->validationErrorResponse('Selected parent_id is not a valid Buddy Type 2 user');
                }
            }

            $randomPassword = Str::random(8);

            $user = new User([
                ...$request->only($allowedFields),
                'password' => Hash::make($randomPassword),
                'is_verified' => true,
                'type_id' => 1,
                'secret_id' => (string) Str::uuid(),
                'parent_id' => $parentId,
                'status' => 'active',
            ]);

            $emailText = "Dear {$request->full_name},\n\n"
                . "You have been registered as an Admin user.\n\n"
                . "Login Credentials:\n"
                . "Email: {$request->email}\n"
                . "Phone: {$request->phone}\n"
                . "Temporary Password: {$randomPassword}\n\n"
                . "Please log in with your phone and change your password immediately.\n\n"
                . "Regards,\nYour Team";

            try {
                Mail::raw($emailText, function ($message) use ($request) {
                    $message->to($request->email)
                        ->subject('Your User Registration Details');
                });
            } catch (Exception $e) {
                return $this->serverErrorResponse('Failed to send registration email: ' . $e->getMessage());
            }
            foreach (['identity_proof', 'address_proof', 'profile_logo'] as $fileField) {
                if ($request->hasFile($fileField)) {
                    $path = $request->file($fileField)->store("users/{$user->id}/{$fileField}", 'public');
                    $user->$fileField = $path;
                }
            }

            $user->save();

            return $this->createdResponse([
                'user_id' => $user->id,
                'parent_id' => $parentId
            ], 'User created and email sent successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Error: ' . $e->getMessage());
        }
    }

    public function AdminChangePassword(Request $request)
    {
        try {
            /** @var \App\Models\Admin $admin */
            $admin = auth('admin')->user();

            $validationResult = AuthValidation::ChangePassword($request);
            if ($validationResult !== true) {
                return $this->validationErrorResponse($validationResult);
            }

            if (!Hash::check($request->current_password, $admin->password)) {
                return $this->validationErrorResponse('The current password is incorrect');
            }

            $admin->update([
                'password' => Hash::make($request->new_password),
                'password_changed_at' => now()->setTimezone('Asia/Kolkata'),
            ]);

            return $this->okResponse($admin->id, 'Password changed successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong while changing the password.', $e->getMessage());
        }
    }
    protected function generateStrongPassword($length = 8)
    {
        $characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
        return substr(str_shuffle(str_repeat($characters, ceil($length / strlen($characters)))), 0, $length);
    }
    public function AdminUpdate(Request $request, $admin_id)
    {
        try {
            $loggedInAdmin = auth('admin')->user();

            if (!$loggedInAdmin || !in_array($loggedInAdmin->role, ['1', '2'])) {
                return $this->forbiddenResponse('Only role 1 or 2 admins can update.');
            }

            if (!$admin_id) {
                return $this->validationErrorResponse('admin_id is required.');
            }

            $targetAdmin = Admin::find($admin_id);
            if (!$targetAdmin) {
                return $this->notFoundResponse('Target admin not found.');
            }

            //if ($targetAdmin->parent_id !== $loggedInAdmin->id) {
            //    return $this->forbiddenResponse('You are not authorized to update this admin.');
            //}

            $allowedFields = [
                'full_name',
                'email',
                'phone',
                'designation',
                'department',
                'employee_id',
                'date_of_joining',
                'status',
                'gender',
                'type_id',
                'status'
            ];

            $updatedFields = [];

            if ($request->hasFile('profile_image')) {
                if ($targetAdmin->profile_image && Storage::disk('public')->exists($targetAdmin->profile_image)) {
                    Storage::disk('public')->delete($targetAdmin->profile_image);
                }

                $profileImage = $request->file('profile_image');
                $folder = 'admin/profile_image/' . $targetAdmin->id;
                $filename = time() . '_' . $profileImage->getClientOriginalName();
                $profileImage->storeAs($folder, $filename, 'public');

                $targetAdmin->profile_image = $folder . '/' . $filename;
                $updatedFields['profile_image'] = $targetAdmin->profile_image;
            }

            foreach ($allowedFields as $field) {
                if ($request->filled($field)) {
                    $targetAdmin->$field = $request->input($field);
                    $updatedFields[$field] = $request->input($field);
                }
            }

            if (!empty($updatedFields)) {
                $targetAdmin->save();
            }

            return $this->okResponse([
                'admin_id' => $targetAdmin->id,
                'updated_fields' => $updatedFields
            ], 'Admin updated successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse(
                'Something went wrong while updating the admin.',
                $e->getMessage()
            );
        }
    }
    public function AdminDelete($admin_id)
    {
        try {
            /** @var \App\Models\Admin $loggedInAdmin */
            $loggedInAdmin = auth('admin')->user();

            if (!$loggedInAdmin || !in_array($loggedInAdmin->role, ['1', '2'])) {
                return $this->forbiddenResponse('Only role 1 or 2 admins can delete.');
            }

            $targetAdmin = Admin::find($admin_id);
            if (!$targetAdmin) {
                return $this->notFoundResponse('Target admin not found.');
            }

            if ($targetAdmin->parent_id !== $loggedInAdmin->id) {
                return $this->forbiddenResponse('You are not authorized to delete this admin.');
            }

            if ($targetAdmin->profile_image && Storage::disk('public')->exists($targetAdmin->profile_image)) {
                Storage::disk('public')->delete($targetAdmin->profile_image);
            }

            $deletedId = $targetAdmin->id;
            $targetAdmin->delete();

            return $this->okResponse(['admin_id' => $deletedId], 'Admin deleted successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong while deleting the admin.', $e->getMessage());
        }
    }

    public function show_admin(Request $request)
    {
        $user = auth('admin')->user();

        if (in_array($user->role, ['2', '3'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin can view.'
            ], 403);
        }

        $perPage = $request->input('per_page');
        if (!is_numeric($perPage) || $perPage <= 0) {
            $perPage = null;
        }

        $query = Admin::select(
            'id',
            'type_id',
            'full_name',
            'profile_image',
            'email',
            'phone',
            'role',
            'parent_id',
            'gender',
            'designation',
            'department',
            'employee_id',
            'date_of_joining',
            'status',
            'last_login',
            'is_verified',
            'created_at'
        )->whereIn('role', ['2', '3'])->orderBy('id', 'desc');

        // Department filter
        if ($request->filled('department') && in_array($request->input('department'), ['2', '3'])) {
            $query->where('role', $request->input('department'));
        }

        // Status and Gender Filters
        $filters = [
            'status' => ['active', 'inactive'],
            'gender' => ['Male', 'Female', 'Other'],
        ];
        foreach ($filters as $field => $allowedValues) {
            if ($request->filled($field) && in_array($request->input($field), $allowedValues)) {
                $query->where($field, $request->input($field));
            }
        }

        // Date range filter
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [$startDate, $endDate]);
        }

        // 🔍 Global search
        if ($request->filled('search')) {
            $search = strtolower($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->whereRaw('LOWER(full_name) LIKE ?', ["%$search%"])
                    ->orWhereRaw('LOWER(email) LIKE ?', ["%$search%"])
                    ->orWhereRaw('LOWER(phone) LIKE ?', ["%$search%"])
                    ->orWhereRaw('LOWER(gender) LIKE ?', ["%$search%"])
                    ->orWhereRaw('LOWER(status) LIKE ?', ["%$search%"])
                    ->orWhereRaw('LOWER(department) LIKE ?', ["%$search%"])
                    ->orWhereRaw('LOWER(designation) LIKE ?', ["%$search%"])
                    ->orWhereRaw('CAST(employee_id AS CHAR) LIKE ?', ["%$search%"])
                    ->orWhereRaw('CAST(date_of_joining AS CHAR) LIKE ?', ["%$search%"]);
            });
        }

        // Paginate or return all
        $data = $perPage ? $query->paginate($perPage) : $query->get();

        return response()->json([
            'message' => 'All User data fetched successfully' . ($perPage ? ' (paginated).' : ' (all records).'),
            'data' => $data
        ], 200);
    }


    public function getUserbyId($id)
    {
        $user = auth('admin')->user();

        if (in_array($user->role, ['2', '3'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin can view .'
            ], 403);
        }

        $categories = Admin::select('id', 'type_id', 'full_name', 'profile_image', 'email', 'phone', 'role', 'parent_id', 'gender', 'designation', 'department', 'employee_id', 'date_of_joining', 'status', 'last_login', 'is_verified', 'created_at')
            ->find($id);

        if (!$categories) {
            return response()->json([
                'error' => 'User not found.'
            ], 404);
        }

        return response()->json([
            'message' => 'User data fetched successfully.',
            'data' => $categories
        ], 200);
    }

    public function deleteUserbyId($id)
    {
        $user = auth('admin')->user();

        if (in_array($user->role, ['2', '3'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin can view .'
            ], 403);
        }

        $categories = Admin::find($id);

        if (!$categories) {
            return response()->json([
                'error' => 'User not found.'
            ], 404);
        }

        $categories->delete();

        return response()->json([
            'message' => 'User data deleted successfully.'
        ], 200);
    }

    public function updateAdminbyId(Request $request, $id)
    {
        try {
            $user = auth('admin')->user();

            // Check if the user has the 'admin' role
            if (in_array($user->role, ['2', '3'])) {
                return response()->json([
                    'error' => 'Access denied. Only Admin can view.'
                ], 403);
            }

            $admin = Admin::find($id);

            if (!$admin) {
                return response()->json([
                    'error' => 'Admin not found.'
                ], 404);
            }

            if ($request->has('type_id')) {
                $admin->type_id = $request['type_id'];
            }
            if ($request->has('full_name')) {
                $admin->full_name = $request['full_name'];
            }
            if ($request->has('email')) {
                $admin->email = strtolower(trim($request['email']));
            }
            if ($request->has('phone')) {
                $admin->phone = $request['phone'];
            }
            if ($request->has('role')) {
                $admin->role = $request['role'];
            }
            if ($request->has('gender')) {
                $admin->gender = $request['gender'];
            }
            if ($request->has('designation')) {
                $admin->designation = $request['designation'];
            }
            if ($request->has('department')) {
                $admin->department = $request['department'];
            }

            if ($request->has('employee_id')) {
                $admin->employee_id = $request['employee_id'];
            }
            if ($request->has('date_of_joining')) {
                $cleanDateString = preg_replace('/\s*\(.*\)$/', '', $request['date_of_joining']);
                $parsedDate = Carbon::parse($cleanDateString)->format('Y-m-d');
                $admin->date_of_joining = $parsedDate;
            }
            if ($request->has('status')) {
                $admin->status = $request['status'];
            }

            // Handle profile image
            if ($request->hasFile('profile_image')) {
                if ($admin->profile_image && Storage::disk('public')->exists($admin->profile_image)) {
                    Storage::disk('public')->delete($admin->profile_image);
                }
                $logoFile = $request->file('profile_image');
                $folder = 'admin/profile_image/' . $user->id;
                $filename = time() . '_' . $logoFile->getClientOriginalName();
                $path = $logoFile->storeAs($folder, $filename, 'public');
                $admin->profile_image = $path;
            }

            // Save the updated admin data
            $admin->save();

            // Return the updated admin data as JSON
            return response()->json($admin, 200);
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to update user', $e->getMessage());
        }
    }
    public function phoneRequest(Request $request)
    {
        try {
            $user = auth('admin')->user();
            if (!$user || !in_array($user->role, ['2','3'])) {
                return $this->unauthorizedResponse('Unauthorized access');
            }
            if(!$request->reason) {
                return $this->validationErrorResponse('Reason is required');
            }

            $phoneRequest = new PhoneRequest();
            
            if($request->user_id && $request->lead_id) {
                return $this->validationErrorResponse('Only one of user_id or lead_id should be provided');
            }
            if(!$request->user_id && !$request->lead_id) {
                return $this->validationErrorResponse('Either user_id or lead_id is required');
            }

            if($request->user_id) {
                $phoneRequest->user_id = $request->user_id;
            }
            if($request->lead_id) {
                $phoneRequest->lead_id = $request->lead_id;
            }
            if($request->role_type) {
                $phoneRequest->role_type = $request->role_type;
            }
            $phoneRequest->admin_id = $user->id;
            $phoneRequest->reason = $request->reason;
            $phoneRequest->save();

            return response()->json([
                'status' => true,
                'message' => 'Phone request created successfully.',
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Failed to create phone request: ' . $e->getMessage()
            ], 500);
        }
    }
    
    public function getPhoneRequests()
    {
        try {
            $user = auth('admin')->user();
            if (!$user || !in_array($user->role, ['2','3'])) {
                return $this->unauthorizedResponse('Unauthorized access');
            }

            $requests = PhoneRequest::with(['user', 'lead','admin'])->get();

            return response()->json([
                'status' => true,
                'data' => $requests
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Failed to retrieve phone requests: ' . $e->getMessage()
            ], 500);
        }
    }
}
