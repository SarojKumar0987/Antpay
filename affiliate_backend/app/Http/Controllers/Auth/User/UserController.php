<?php

namespace App\Http\Controllers\Auth\User;
use Illuminate\Support\Facades\Notification;
use App\Notifications\AdminNotification;
use App\Models\Admin;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;
use App\Helpers\AuthValidation;
use App\Traits\ApiResponse;
use App\Models\User;
use Exception;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Auth;


class UserController extends Controller
{
      protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }
    use ApiResponse;
    public function UserDashboard()
    {
        try {
            $user = auth('user')->user();
            $hiddenFields = ['otp', 'otp_expires_at', 'password_changed_at', 'secret_id'];

            switch ($user->buddy_type) {
                case 1:
                    $user = User::where('id', $user->id)
                        ->where('buddy_type', 1)
                        ->first()
                        ->makeHidden($hiddenFields);
                    break;
                case 2:
                    $user = User::where('id', $user->id)
                        ->where('buddy_type', 2)
                        ->first()
                        ->makeHidden($hiddenFields);
                    break;
                case 3:
                    $user = User::where('id', $user->id)
                        ->where('buddy_type', 3)
                        ->first()
                        ->makeHidden($hiddenFields);
                    break;
            }

            return $this->okResponse($user, 'User Dashboard Successfully');
        } catch (Exception $e) {
            Log::error('UserDashboard Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to retrieve dashboard');
        }
    }
    public function UserUpdate(Request $request, $id)
    {
        try {
            /** @var \App\Models\User $authUser */
            $authUser = auth('user')->user();

            $userToUpdate = User::find($id);

            if (!$userToUpdate) {
                return $this->notFoundResponse('User not found.');
            }

            // Check if the target user is not the auth_user and not its child
            if ($userToUpdate->id !== $authUser->id && $userToUpdate->parent_id != $authUser->id) {
                return $this->unauthorizedResponse('You are not authorized to update this user.');
            }

            $updatedData = ['id' => $userToUpdate->id];

            $fieldsToUpdate = [
                'full_name',
                'dob_or_incorporation',
                'phone',
                'aadhaar_number',
                'email',
                'pan_number',
                'address_line',
                'state',
                'city',
                'pincode',
                'gender',
                'status',
                'gst_details',
            ];

            foreach ($fieldsToUpdate as $field) {
                if ($request->has($field) && $request->$field != $userToUpdate->$field) {
                    $userToUpdate->$field = $request->$field;
                    $updatedData[$field] = $userToUpdate->$field;
                }
            }

            // Handle file uploads
            if ($request->hasFile('address_proof')) {
                $userToUpdate->address_proof = $this->updateFile($request->file('address_proof'), $userToUpdate->address_proof, 'address_proof', $userToUpdate->id);
                $updatedData['address_proof'] = $userToUpdate->address_proof;
            }

            if ($request->hasFile('identity_proof')) {
                $userToUpdate->identity_proof = $this->updateFile($request->file('identity_proof'), $userToUpdate->identity_proof, 'identity_proof', $userToUpdate->id);
                $updatedData['identity_proof'] = $userToUpdate->identity_proof;
            }

            if ($request->hasFile('profile_logo')) {
                $userToUpdate->profile_logo = $this->updateFile($request->file('profile_logo'), $userToUpdate->profile_logo, 'profile_logo', $userToUpdate->id);
                $updatedData['profile_logo'] = $userToUpdate->profile_logo;
            }

            // Save only if any field changed
            if (count($updatedData) > 1) {
                $userToUpdate->save();
                   $this->notifier->notifyAdmins([
                                    'user'       => Auth::id(),
                                    'identifier' => 'User_list',
                                    'message' => "Profile updated by user :{$request->full_name}({$request->phone})",
                                   'details' => [
                      'full_name' => $request->full_name,
                'email' => $request->email,
                'phone' => $request->phone,
               ],
                ]);


                return $this->okResponse($updatedData, 'User Profile Updated Successfully.');
            } else {
                return $this->okResponse(['id' => $userToUpdate->id], 'No changes made to the profile.');
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('An error occurred while updating profile.', $e->getMessage());
        }
    }
    private function updateFile($file, $existingPath, $folderName, $userId)
    {
        if ($existingPath && Storage::disk('public')->exists($existingPath)) {
            Storage::disk('public')->delete($existingPath);
        }
        $folder = "{$folderName}/{$userId}";
        $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
        $file->storeAs($folder, $filename, 'public');

        return "{$folder}/{$filename}";
    }

    public function UserExecutive(Request $request)
    {
        try {
            $user = auth('user')->user();

            if ($user->buddy_type != 2) {
                return $this->unauthorizedResponse('Only Bizbuddy executives can access this data.');
            }

            $perPage = $request->input('per_page');
            $hiddenFields = ['otp', 'otp_expires_at', 'password_changed_at', 'secret_id', 'parent_id'];

            $query = User::where('buddy_type', 3)
                ->where('parent_id', $user->id);
            // === Filters ===
            if ($request->filled('start_date') && $request->filled('end_date')) {
                $query->whereBetween('created_at', [$request->start_date, $request->end_date]);
            }

            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }

            if ($request->filled('gender')) {
                $query->where('gender', $request->gender);
            }

            if ($request->filled('city')) {
                $query->where('city', 'like', '%' . $request->city . '%');
            }

            if ($request->filled('state')) {
                $query->where('state', 'like', '%' . $request->state . '%');
            }
            // === Global Search ===
            if ($request->filled('search')) {
                $search = strtolower($request->search);
                $query->where(function ($q) use ($search) {
                    $q->whereRaw('LOWER(full_name) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(phone) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(email) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(status) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(gender) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(city) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(state) LIKE ?', ["%{$search}%"]);
                });
            }
            // Transform function to hide sensitive fields
            $transformUser = function ($user) use ($hiddenFields) {
                return $user->makeHidden($hiddenFields);
            };

            if ($perPage) {
                $users = $query->paginate($perPage);

                if ($users->isEmpty()) {
                    return $this->okResponse([], 'No related users found');
                }

                $users->getCollection()->transform($transformUser);
                return $this->okResponse($users, 'Users Fetched Successfully');
            } else {
                $users = $query->get();

                if ($users->isEmpty()) {
                    return $this->okResponse(['data' => []], 'No related users found');
                }

                $users->transform($transformUser);
                return $this->okResponse(['data' => $users], 'Users Fetched Successfully');
            }
        } catch (Exception $e) {
            Log::error('UserExecutive Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to retrieve user data.', $e->getMessage());
        }
    }
    public function UserChangePassword(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = auth('user')->user();

        $validationResult = AuthValidation::ChangePassword($request);
        if ($validationResult !== true) {
            return $this->validationErrorResponse($validationResult);
        }

        if (!Hash::check($request->current_password, $user->password)) {
            return $this->validationErrorResponse('The current password is incorrect.');
        }

        try {
            $user->update([
                'password' => Hash::make($request->new_password),
                'password_changed_at' => now()->setTimezone('Asia/Kolkata'),
            ]);
              $this->notifier->notifyAdmins([
                                    'user'       => Auth::id(),
                                    'identifier' => 'User_list',
                                    'message' => "Password updated by user ",

                ]);
            return $this->okResponse(message: 'Password changed successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse(
                'Failed to Update Password'
            );
        }
    }
    public function UserLogout(Request $request, $id)
    {
        try {

            $user = auth('user')->user();

            if (!$user || $user->id != $id) {
                return $this->unauthorizedResponse('Unauthorized logout attempt.');
            }

            JWTAuth::invalidate(JWTAuth::getToken());

            return $this->okResponse(
                ['user_id' => $id],
                'User logged out successfully.'
            );
        } catch (Exception $e) {
            return $this->serverErrorResponse('Logout failed: ' . $e->getMessage());
        }
    }
    public function UserStore(Request $request)
    {
        try {
            $user = auth('user')->user();

            if (!$user || $user->buddy_type != 2) {
                return $this->unauthorizedResponse('Only Bizbuddy executives can access this data.');
            }

            // Validate request
            $validationResult = AuthValidation::UserStore($request);
            if ($validationResult !== true) {
                return $this->validationErrorResponse($validationResult);
            }

            // Generate password and secret ID
            $generatedPassword = $this->generateStrongPassword(8);
            $secretId = (string) Str::uuid();

            $newUser = new User([
                'full_name'            => $request->full_name,
                'email'                => $request->email,
                'phone'                => $request->phone,
                'buddy_type'           => 3,
                'dob_or_incorporation' => $request->dob_or_incorporation,
                'aadhaar_number'       => $request->aadhaar_number,
                'pan_number'           => $request->pan_number,
                'address_line'         => $request->address_line,
                'state'                => $request->state,
                'city'                 => $request->city,
                'pincode'              => $request->pincode,
                'gender'               => $request->gender,
                'parent_id'            => $user->id,
                'type_id'              => 1,
                'status'               => 'active',
                'is_verified'          => true,
                'password'             => Hash::make($generatedPassword),
                'secret_id'            => $secretId,
            ]);

            // Handle file uploads
            foreach (['address_proof', 'identity_proof', 'profile_logo'] as $fileField) {
                if ($request->hasFile($fileField)) {
                    $path = $request->file($fileField)->store("users/{$user->id}/{$fileField}", 'public');
                    $newUser->$fileField = $path;
                }
            }

            // Prepare email content
            $emailText = "Dear {$newUser->full_name},\n\n"
                . "You have been registered under Bizbuddy Executive: {$user->full_name}.\n\n"
                . "Login Credentials:\n"
                . "Email: {$newUser->email}\n"
                . "Phone: {$newUser->phone}\n"
                . "Temporary Password: {$generatedPassword}\n\n"
                . "Please log in and change your password.\n\n"
                . "Regards,\nYour Team";

            try {
                // Send the email
                Mail::raw($emailText, function ($message) use ($newUser) {
                    $message->to($newUser->email)
                        ->subject('Your Registration Details');
                });

                $newUser->save();
                    $this->notifier->notifyAdmins([
                       'user'       => Auth::id(),
                        'identifier' => 'User_list',
                        'message' => "New User registered {$request->full_name}({ $request->phone})",
                        'details' => [
                                'full_name' => $request->full_name,
                            'email' => $request->email,
                            'phone' => $request->phone,
                        ],
                            ]);
                return $this->createdResponse([
                    'user_id'   => $newUser->id,
                    'parent_id' => $user->id,
                ], 'User Created and Email Sent Successfully.');
            } catch (Exception $e) {
                return $this->serverErrorResponse('Failed to send email: ' . $e->getMessage());
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('Error: ' . $e->getMessage());
        }
    }

    public static function generateStrongPassword($length = 8)
    {
        $characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
        return substr(str_shuffle(str_repeat($characters, ceil($length / strlen($characters)))), 0, $length);
    }

    public function UpdateSelf(Request $request)
    {
        try {
            /** @var \App\Models\User $user */
            $user = auth('user')->user();

            if (!$user) {
                return $this->unauthorizedResponse('User not authenticated.');
            }

            $updatedData = ['id' => $user->id];

            $fieldsToUpdate = [
                'full_name',
                'dob_or_incorporation',
                'phone',
                'aadhaar_number',
                'email',
                'pan_number',
                'address_line',
                'state',
                'city',
                'pincode',
                'gender',
                'status',
                'gst_details',
            ];

            foreach ($fieldsToUpdate as $field) {
                if ($request->has($field) && $request->$field != $user->$field) {
                    $user->$field = $request->$field;
                    $updatedData[$field] = $user->$field;
                }
            }

            if ($request->hasFile('address_proof')) {
                $user->address_proof = $this->updateFile($request->file('address_proof'), $user->address_proof, 'address_proof', $user->id);
                $updatedData['address_proof'] = $user->address_proof;
            }

            if ($request->hasFile('identity_proof')) {
                $user->identity_proof = $this->updateFile($request->file('identity_proof'), $user->identity_proof, 'identity_proof', $user->id);
                $updatedData['identity_proof'] = $user->identity_proof;
            }

            if ($request->hasFile('profile_logo')) {
                $user->profile_logo = $this->updateFile($request->file('profile_logo'), $user->profile_logo, 'profile_logo', $user->id);
                $updatedData['profile_logo'] = $user->profile_logo;
            }

            if (count($updatedData) > 1) {
                $user->save();
                  $this->notifier->notifyAdmins([
                         'user'       => Auth::id(),
                        'identifier' => 'User_list',
                        'message' => " Profile Updated by {$request->full_name}({ $request->phone})",
                        'details' => [
                                'full_name' => $request->full_name,
                            'email' => $request->email,
                            'phone' => $request->phone,
                        ],
                            ]);
                return $this->okResponse($updatedData, 'Your profile has been updated successfully.');
            } else {
                return $this->okResponse(['id' => $user->id], 'No changes made to your profile.');
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('Error updating profile.', $e->getMessage());
        }
    }

    public function UserByParentId(Request $request, $Id)
    {
        try {
            $user = auth('user')->user();

            // Only Bizbuddy executives can access
            if (!$user || $user->buddy_type != 2) {
                return $this->unauthorizedResponse('Only Bizbuddy executives can access this data.');
            }

            // Find the user with given $Id who has buddy_type = 3 and belongs to this executive
            $childUser = User::where('id', $Id)
                ->where('buddy_type', 3)
                ->where('parent_id', $user->id)
                ->first();

            if (!$childUser) {
                return $this->notFoundResponse('User not found under your executive list.');
            }

            return $this->okResponse(['data' => $childUser], 'User fetched successfully.');
        } catch (Exception $e) {
            Log::error('getSingleUserUnderExecutive Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to retrieve user data.', $e->getMessage());
        }
    }
}
