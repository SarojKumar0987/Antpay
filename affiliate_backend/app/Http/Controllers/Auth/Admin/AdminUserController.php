<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;
use App\Models\User;
use Exception;
use App\Traits\ApiResponse;
use App\Models\Product;
use App\Models\UsersAuthorisationCredential;
use Illuminate\Support\Facades\Storage;
use \App\Helpers\Adminvalidation;
use Illuminate\Support\Facades\Log;
use App\Services\NotificationService;


class AdminUserController extends Controller
{
    use ApiResponse;
    protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }
    public function Userindex(Request $request)
    {
        try {
            $admin = Auth::guard('admin')->user();

            // if (!$admin || !in_array($admin->role, [1, 2])) {
            //     return $this->forbiddenResponse('Permission denied. You are not authorized to view users');
            // }

            $perPage = $request->input('per_page');
            $startDate = $request->input('start_date');
            $endDate = $request->input('end_date');
            $query = User::whereNotNull('email');  // Only include users with non-null email

            if ($request->has('user_type') && in_array($request->input('user_type'), [1, 2, 3])) {
                $query->where('buddy_type', $request->input('user_type'));
            }

            if ($startDate && $endDate) {
                $query->whereBetween('created_at', [$startDate, $endDate]);
            }

            $filters = [
                'status' => ['active', 'inactive'],
                'gender' => ['Male', 'Female', 'Other'],
            ];

            foreach ($filters as $field => $allowedValues) {
                if ($request->filled($field) && in_array($request->input($field), $allowedValues)) {
                    $query->where($field, $request->input($field));
                }
            }
            foreach (['city', 'state'] as $field) {
                if ($request->filled($field)) {
                    $query->where($field, 'like', '%' . $request->input($field) . '%');
                }
            }
            //not to send buddy_executive users
            if ($request->input('buddy_executive') === 'true') {
                $query->whereIn('buddy_type', [1, 2]);
            } else if ($request->filled('buddy_type') && in_array($request->input('buddy_type'), [1, 2, 3])) {
                $query->where('buddy_type', $request->input('buddy_type'));
            }

            if ($request->filled('search')) {
                $search = strtolower($request->input('search'));
                $query->where(function ($q) use ($search) {
                    $q->whereRaw('LOWER(full_name) LIKE ?', ["%$search%"])
                        ->orWhereRaw('LOWER(phone) LIKE ?', ["%$search%"])
                        ->orWhereRaw('LOWER(email) LIKE ?', ["%$search%"])
                        ->orWhereRaw('LOWER(gender) LIKE ?', ["%$search%"])
                        ->orWhereRaw('LOWER(city) LIKE ?', ["%$search%"])
                        ->orWhereRaw('LOWER(state) LIKE ?', ["%$search%"])
                        ->orWhereRaw('LOWER(status) LIKE ?', ["%$search%"])
                        ->orWhereRaw('CAST(buddy_type AS CHAR) LIKE ?', ["%$search%"]);
                });
            }


            $query->orderBy('id', 'desc');

            // If per_page is provided, paginate; otherwise, return all
            $users = $perPage ? $query->paginate($perPage) : $query->get();

            // Hide sensitive fields
            $users->makeHidden(['password', 'otp', 'secret_id', 'otp_expires_at', 'remember_token']);

            return $this->okResponse($users->toArray(), 'Users retrieved successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Error retrieving users: ' . $e->getMessage());
        }
    }
    public function UserUpdate(Request $request)
    {
        try {
            $admin = Auth::guard('admin')->user();

            if (!in_array($admin->role, [1, 2])) {
                return $this->forbiddenResponse('Permission denied. You are not authorized to update user data');
            }

            $userId = $request->input('user_id');
            $user = User::find($userId);

            if (!$user) {
                return $this->notFoundResponse('User not found');
            }
            if ($request->filled('parent_id')) {
                if ($request->filled('buddy_type') && $request->input('buddy_type') == 3) {
                    $user->parent_id = $request->input('parent_id');
                } else {
                    return $this->badRequestResponse('Parent ID can only be set for Buddy Executive users.');
                }
            }

            $fieldsToUpdate = ['full_name', 'email', 'phone', 'buddy_type', 'gender', 'dob_or_incorporation', 'gst_details', 'aadhaar_number', 'pan_number', 'address_line', 'state', 'city', 'pincode', 'status'];
            foreach ($fieldsToUpdate as $field) {
                if ($request->has($field)) {
                    $user->$field = $request->input($field);
                }
            }

            $fileFields = ['address_proof', 'identity_proof', 'profile_logo'];
            foreach ($fileFields as $fileField) {
                if ($request->hasFile($fileField)) {
                    if ($user->$fileField && Storage::disk('public')->exists($user->$fileField)) {
                        Storage::disk('public')->delete($user->$fileField);
                    }
                    $file = $request->file($fileField);
                    $filename = time() . '_' . $file->getClientOriginalName();
                    $file->storeAs("{$fileField}/{$user->id}", $filename, 'public');
                    $user->$fileField = "{$fileField}/{$user->id}/" . $filename;
                }
            }

            $user->save();
            $this->notifier->notifyUser([
                'user_id' => $request->user_id,
                'identifier' => 'UserProfile',
                'message' => "Admin updated your Profile",
                'details' => [
                    'assigned_by' => 'admin',
                ],
            ]);
            return $this->okResponse([
                'user_id' => $user->id,
                'updated_fields' => $request->only($fieldsToUpdate)
            ], 'User updated successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to update user', $e->getMessage());
        }
    }
    public function Userdestroy($user_id)
    {
        try {
            $admin = Auth::guard('admin')->user();

            if ($admin->role != 1) {
                return $this->forbiddenResponse('Permission denied. Only role 1 admin can delete users');
            }

            // $userId = $request->input('user_id');

            $user = User::find($user_id);

            if (!$user) {
                return $this->notFoundResponse('User not found');
            }
            $user->delete();

            return $this->okResponse('User Deleted Successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to delete user', $e->getMessage());
        }
    }
    public function AssignProductToUser(Request $request)
    {
        try {
            $admin = Auth::guard('admin')->user();

            if (!in_array($admin->role, [1, 2])) {
                return response()->json([
                    'status' => false,
                    'message' => 'Permission denied. You are not authorized to perform this action.',
                ], 403);
            }

            $request->validate([
                'user_id' => 'required|exists:users,id',
                'product_id' => 'required|exists:products,id',
                'authorisation_status' => 'required|in:Assigned,Not_assigned',
            ]);

            $product = Product::findOrFail($request->product_id);

            $credential = UsersAuthorisationCredential::create([
                'assigned_by' => $admin->id,
                'users_id' => $request->user_id,
                'product_id' => $product->id,
                'authorisation_status' => $request->authorisation_status,
                'portal_url' => $product->portal_url,
                'portal_username' => $product->portal_username,
                'portal_password' => $product->portal_password,
            ]);

            return $this->okResponse($credential, 'Product credentials assigned successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong: ', $e->getMessage());
        }
    }
    public function assignProductIndex(Request $request)
    {
        try {
            $user = Auth::guard('user')->user();

            $credentials = UsersAuthorisationCredential::where('users_id', $user->id)
                ->where('authorisation_status', 'Assigned')
                ->get([
                    'portal_url',
                    'portal_username',
                    'portal_password'
                ]);

            return $this->okResponse($credentials, 'Portal credentials fetched successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong: ' . $e->getMessage());
        }
    }
    public function UserListing(Request $request)
    {
        $admin = Auth::guard('admin')->user();
        $validation = Adminvalidation::Userlisting($request);
        if ($validation !== true) {
            return $this->badRequestResponse($validation);
        }
        if (!in_array($admin->role, [1, 2])) {
            return $this->forbiddenResponse('Permission denied. You are not authorized to view users');
        }
        try {
            if ($request->has('user_type')) {
                $users = User::where('buddy_type', $request->user_type)
                    ->get(['id', 'full_name', 'email', 'phone', 'buddy_type', 'amount', 'parent_id']);
            } else {
                $users = User::select(['id', 'full_name', 'email', 'phone', 'buddy_type', 'amount', 'parent_id'])->get();
            }

            return $this->okResponse($users, 'User listing fetched successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to fetch user listing.');
        }
    }

    public function showSingleUser(Request $request, $user_id)
    {
        $admin = Auth::guard('admin')->user();

        if (!$admin || !in_array($admin->role, [1, 2, 3])) {
            return $this->forbiddenResponse('Unauthorized access.');
        }

        try {
            $user = User::findOrFail($user_id);

            $user->makeHidden([
                'otp',
                'otp_expires_at',
                'password_changed_at',
                'secret_id'
            ]);

            $user->buddy_type = match ((int) $user->buddy_type) {
                1 => 'Buddy',
                2 => 'Bizbuddy',
                3 => 'Bizbuddy Executive',
                default => 'Unknown'
            };

            return $this->okResponse($user->toArray(), 'User details fetched successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Error fetching user details: ' . $e->getMessage());
        }
    }

    public function UsersRowsJson(Request $request)
    {
        try {
            $admin = Auth::guard('admin')->user();

            if (!$admin || !in_array($admin->role, [1, 2, 3])) {
                return $this->forbiddenResponse('Unauthorized access.');
            }

            $perPage = $request->input('per_page', null);
            $query = User::whereNotNull('email');

            $users = $perPage ? $query->paginate($perPage) : $query->get();

            $data = ($perPage ? collect($users->items()) : $users)->map(function ($user) {
                return [
                    'id' => $user->id,
                    'type_id' => $user->type_id,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'buddy_type' => $user->buddy_type,
                    'parent_id' => $user->parents_id,
                    'gender' => $user->gender,
                    'dob_or_incorporation' => $user->dob_or_incorporation,
                    'gst_details' => $user->gst_details,
                    'address_proof' => $user->address_proof,
                    'identity_proof' => $user->identity_proof,
                    'profile_logo' => $user->profile_logo ? asset('storage/' . $user->profile_logo) : '-',
                    'address_line' => $user->address_line,
                    'pan_number' => $user->pan_number,
                    'aadhaar_number' => $user->aadhaar_number,
                    'state' => $user->state,
                    'city' => $user->city,
                    'pincode' => $user->pincode,
                    'is_verified' => $user->is_verified ? 'Yes' : 'No',
                    'amount' => $user->amount,
                    'status' => $user->status,
                    'created_at' => $user->created_at ? $user->created_at->format('Y-m-d H:i') : '-',
                    'updated_at' => $user->updated_at ? $user->updated_at->format('Y-m-d H:i') : '-',
                ];
            });

            if ($perPage) {
                return $this->okResponse([
                    'data' => $data,
                    'current_page' => $users->currentPage(),
                    'last_page' => $users->lastPage(),
                    'per_page' => $users->perPage(),
                    'total' => $users->total(),
                ], 'Users data fetched with pagination.');
            } else {
                return $this->okResponse($data, 'Users data fetched successfully.');
            }
        } catch (Exception $e) {
            Log::error('UsersRowsJson Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to fetch users data.', $e->getMessage());
        }
    }
}
