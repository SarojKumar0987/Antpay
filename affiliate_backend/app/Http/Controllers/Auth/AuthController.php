<?php

namespace App\Http\Controllers\Auth;
use App\Notifications\AdminNotification;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Http;
use App\Helpers\AuthValidation;
use App\Models\User;
use App\Models\Admin;
use Carbon\Carbon;
use Exception;
use App\Traits\ApiResponse;
use Illuminate\Support\Str;
use App\Mail\ForgotPasswordMail;
use Tymon\JWTAuth\Facades\JWTAuth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    use ApiResponse;

public function SendOTP(Request $request)
{
    try {
        $validation = AuthValidation::validatePhone($request);
        if ($validation !== true) {
            return $this->validationErrorResponse($validation);
        }

        $phone = $request->phone;
        $otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $expiresAt = now()->addMinutes(10);

        if ($request->RoleType == '2') {
            $admin = Admin::where('phone', $phone)->first();
            if (!$admin) return $this->validationErrorResponse('Admin Not Found');

            $admin->update([
                'otp' => $otp,
                'otp_expires_at' => $expiresAt,
                'is_verified' => false,
            ]);
        }

        if ($request->RoleType == '1') {
            $user = User::where('phone', $phone)->first();

            if ($user) {
                $user->update([
                    'otp' => $otp,
                    'otp_expires_at' => $expiresAt,
                    'is_verified' => false,
                ]);
            } else {
                User::create([
                    'phone' => $phone,
                    'otp' => $otp,
                    'otp_expires_at' => $expiresAt,
                    'is_verified' => false,
                    'type_id' => 1,
                    'secret_id' => Str::uuid(),
                    'status' => 'active',
                ]);
            }
        }

        $payload = [
            "messages" => [
                [
                    "from" => "ANTPAY",
                    "destinations" => [
                         ["to" => "91{$phone}"]
                    ],
                    "text" => "OTP to Login on ANTPAY is $otp and is valid for 2 minutes. Do not share this OTP with anyone for security reasons. -ANTWORKS",
                    "regional" => [
                        "indiaDlt" => [
                            "principalEntityId" => "1401546910000020263",
                            "contentTemplateId" => "1107174540864698721"
                        ]
                    ]
                ]
            ]
        ];

        // Send request to Infobip
        $response = Http::withHeaders([
            'Authorization' => 'App ' . config('services.infobip.api_key'),
            'Content-Type'  => 'application/json',
            'Accept'        => 'application/json',
        ])->post(config('services.infobip.url') . '/sms/2/text/advanced', $payload);

        if (!$response->successful()) {
            Log::error('Infobip SMS Error', ['response' => $response->body()]);
            return $this->serverErrorResponse('Failed to Send OTP');
        }

        return $this->okResponse([
            'phone' => substr($phone, 0, 3) . 'XXXXX' . substr($phone, -2),
        ], 'OTP Sent Successfully');

    } catch (Exception $e) {
        Log::error('Send OTP Error: ' . $e->getMessage());
        return $this->serverErrorResponse('Something Went Wrong While Sending OTP');
    }
}

    // VerifyOTP
    public function VerifyOTP(Request $request)
    {
        try {
            $validation = AuthValidation::validateOTP($request);
            if ($validation !== true) return $this->validationErrorResponse($validation);

            $accessTokenExpiry = now()->addMinutes(config('jwt.ttl'))->timestamp;
            $refreshTokenExpiry = now()->addMinutes(config('jwt.refresh_ttl'))->timestamp;

            $phone = trim($request->phone);
            $otp = trim($request->otp);

            if ($request->RoleType == '2') {
                $admin = Admin::where('phone', $phone)->first();
                if (!$admin) return $this->notFoundResponse('Admin Not Found');

                if ($admin->status  !== 'active') return $this->unauthorizedResponse('Account is not active.');
                if ($admin->otp !== $otp) return $this->unauthorizedResponse('Incorrect OTP.');
                if ($admin->otp_expires_at && now()->gt($admin->otp_expires_at)) {
                    return $this->badRequestResponse('OTP expired. Request a new one.');
                }

                $admin->update([
                    'otp' => null,
                    'otp_expires_at' => null,
                    'is_verified' => true,
                    'secret_id' => Str::uuid(),
                ]);

                $accessToken = JWTAuth::customClaims([
                    'secret_id' => $admin->secret_id,
                    'guard' => 'admin',
                    'refresh' => false,
                    'exp' => $accessTokenExpiry,
                ])->fromUser($admin);

                $refreshToken = JWTAuth::customClaims([
                    'secret_id' => $admin->secret_id,
                    'guard' => 'admin',
                    'refresh' => true,
                    'exp' => $refreshTokenExpiry,
                ])->fromUser($admin);

                return $this->okResponse([
                    'access_token' => $accessToken,
                    'expires_in' => $accessTokenExpiry,
                    'refresh_token' => $refreshToken,
                    'refresh_token_expires' => $refreshTokenExpiry,
                    'user_type' => $admin->type_id,
                ], 'Admin OTP Verified Successfully');
            }

            if ($request->RoleType == '1') {
                $user = User::where('phone', $phone)->first();
                if (!$user) return $this->notFoundResponse('User Not Found');
                if ($user->status !== 'active') return $this->unauthorizedResponse('Account is not active.');
                if ($user->otp !== $otp) return $this->unauthorizedResponse('Incorrect OTP.');
                if ($user->otp_expires_at && now()->gt($user->otp_expires_at)) {
                    return $this->badRequestResponse('OTP expired. Request a new one.');
                }

                $user->update([
                    'otp' => null,
                    'otp_expires_at' => null,
                    'is_verified' => true,
                    'secret_id' => Str::uuid(),
                ]);

                if ($user->email) {
                    $accessToken = JWTAuth::customClaims([
                        'secret_id' => $user->secret_id,
                        'guard' => 'user',
                        'refresh' => false,
                        'exp' => $accessTokenExpiry,
                    ])->fromUser($user);

                    $refreshToken = JWTAuth::customClaims([
                        'secret_id' => $user->secret_id,
                        'guard' => 'user',
                        'refresh' => true,
                        'exp' => $refreshTokenExpiry,
                    ])->fromUser($user);

                    return $this->okResponse([
                        'access_token' => $accessToken,
                        'expires_in' => $accessTokenExpiry,
                        'refresh_token' => $refreshToken,
                        'refresh_token_expires' => $refreshTokenExpiry,
                        'user_type' => $user->type_id,
                    ], 'User OTP Verified Successfully');
                         $notifys = Admin::first();

                        $data = [
                            'title' => 'New User Added',
                            'message' => 'A new user has been added.',
                            'type' => 'user',
                            'details' => ['user_id' => $user->id],
                        ];

                    $notifys->notify(new AdminNotification($data));
                } else {
                    return $this->okResponse([
                        'user_type' => $user->type_id,
                    ], 'User OTP Verified Successfully, Please Complete Your Registration.');
                }
            }

            return $this->unauthorizedResponse('Invalid Role');
        } catch (Exception $e) {
            Log::error('Verify OTP Exception: ' . $e->getMessage(), [
                'phone' => $request->phone,
            ]);
            return $this->serverErrorResponse('An Error Occurred During OTP Verification.');
        }
    }

    // Register User
    public function Register(Request $request)
    {
        try {
            $user = User::where('phone', $request->phone)->first();
            if (!$user) {
                return $this->notFoundResponse(
                    'User Not Found. Please Verify Your Phone Number First'
                );
            }

            if (!$user->is_verified) {
                return $this->forbiddenResponse(
                    'Please Verify Your OTP First Before Registration'
                );
            }

            if ($user->status !== 'active') {
                return $this->forbiddenResponse("Your account is currently '{$user->status}' and cannot proceed with registration.");
            }

            if ((int) $request->buddy_type === 3) {
                return $this->forbiddenResponse('Registration is Not Allowed For This Bizbuddy Executive');
            }

            $validationResult = AuthValidation::UserRegister($request);
            if ($validationResult !== true) {
                return $this->validationErrorResponse($validationResult);
            }

            $password = $this->generateStrongPassword(8);
            $user->password = Hash::make($password);

            $user->full_name = $request['full_name'];
            $user->email = strtolower(trim($request['email']));
            $user->buddy_type = $request['buddy_type'];
            $user->gender = $request['gender'];
            $user->dob_or_incorporation = $request['dob_or_incorporation'];
            $user->gst_details = $request['gst_details'] ?? null;
            $user->aadhaar_number = $request['aadhaar_number'];
            $user->pan_number = $request['pan_number'];
            $user->address_line = $request['address_line'];
            $user->state = $request['state'];
            $user->city = $request['city'];
            $user->pincode = $request['pincode'];

            if ($request->hasFile('address_proof')) {
                if ($user->address_proof && Storage::disk('public')->exists($user->address_proof)) {
                    Storage::disk('public')->delete($user->address_proof);
                }

                $addressFile = $request->file('address_proof');
                $folder = 'address_proof/' . $user->id;
                $filename = time() . '_' . $addressFile->getClientOriginalName();
                $addressFile->storeAs($folder, $filename, 'public');
                $user->address_proof = $folder . '/' . $filename;
            }

            if ($request->hasFile('identity_proof')) {
                if ($user->identity_proof && Storage::disk('public')->exists($user->identity_proof)) {
                    Storage::disk('public')->delete($user->identity_proof);
                }

                $identityFile = $request->file('identity_proof');
                $folder = 'identity_proof/' . $user->id;
                $filename = time() . '_' . $identityFile->getClientOriginalName();
                $identityFile->storeAs($folder, $filename, 'public');
                $user->identity_proof = $folder . '/' . $filename;
            }

            if ($request->hasFile('profile_logo')) {
                if ($user->profile_logo && Storage::disk('public')->exists($user->profile_logo)) {
                    Storage::disk('public')->delete($user->profile_logo);
                }

                $logoFile = $request->file('profile_logo');
                $folder = 'profile_logo/' . $user->id;
                $filename = time() . '_' . $logoFile->getClientOriginalName();
                $logoFile->storeAs($folder, $filename, 'public');
                $user->profile_logo = $folder . '/' . $filename;
            }

            $user->save();

            try {
                $content = "Dear {$user->full_name},\n\n"
                    . "Thank you for registering.\n"
                    . "Your temporary password: $password\n\n"
                    . "Please log in and change it.\n\n"
                    . "Regards,\nSupport Team";

                Mail::raw($content, function ($msg) use ($user) {
                    $msg->to($user->email)
                        ->subject('Your Account Password');
                });
            } catch (Exception $mailError) {
                return $this->serverErrorResponse(
                    'There Was An Error Sending The Email: ' . $mailError->getMessage()
                );
            }
            $accessTokenExpiry = now()->addMinutes(config('jwt.ttl'))->timestamp;
            $refreshTokenExpiry = now()->addMinutes(config('jwt.refresh_ttl'))->timestamp;

            $accessToken = JWTAuth::claims([
                'secret_id' => $user->secret_id,
                'guard' => 'user',
                'refresh' => false,
                'exp' => $accessTokenExpiry
            ])->fromUser($user);

            $refreshToken = JWTAuth::claims([
                'secret_id' => $user->secret_id,
                'guard' => 'user',
                'refresh' => true,
                'exp' => $refreshTokenExpiry
            ])->fromUser($user);


            return $this->createdResponse([
                'access_token' => $accessToken,
                'access_token_expiry' => $accessTokenExpiry,
                'refresh_token' => $refreshToken,
                'refresh_token_expires' => $refreshTokenExpiry,
                'user_type' => $user->type_id,
            ], 'User Registered Successfully. Password Sent Via Email');
        } catch (Exception $e) {
            Log::error('Something Went Wrong. Please Try Again Later: ' . $e->getMessage());
            return $this->serverErrorResponse(
                'Something Went Wrong. Please Try Again Later'
            );
        }
    }
    public static function generateStrongPassword($length = 8)
    {
        $characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
        return substr(str_shuffle(str_repeat($characters, ceil($length / strlen($characters)))), 0, $length);
    }

    public function Login(Request $request)
    {
        $validationResult = AuthValidation::Login($request);
        if ($validationResult !== true) {
            return $this->validationErrorResponse($validationResult);
        }

        // Explicitly check role type
        if ($request->RoleType == '1') {
            $authUser = User::where('email', $request['email'])->first();
        } elseif ($request->RoleType == '2') {
            $authUser = Admin::where('email', $request['email'])->first();
        } else {
            return $this->validationErrorResponse('Invalid Role Type.');
        }

       if (!$authUser || !Hash::check($request['password'], $authUser->password)) {
            return $this->unauthorizedResponse('Invalid Credentials');
        }

        // Generate OTP
        $otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $otpExpiresAt = now()->addMinutes(10);

        // Store OTP
        $authUser->update([
            'otp' => $otp,
            'otp_expires_at' => $otpExpiresAt,
            'is_verified' => false,
        ]);

        try {
            // Prepare OTP Email
            $emailContent = "Hello {$authUser->full_name},\n\n"
                . "Login Verification\n\n"
                . "Your One-Time Password (OTP) for login is: $otp\n\n"
                . "This OTP is valid for 10 minutes. Do not share it.\n\n"
                . "If you didn't request this, please ignore this email.\n\n"
                . "Thanks,\n"
                . "The Team";

            Mail::raw($emailContent, function ($message) use ($authUser) {
                $message->to($authUser->email)
                    ->subject('Login Verification - Your OTP');
            });

            return $this->okResponse(
                $authUser->email,
                'OTP Sent Successfully, Please Check Your Email'
            );
        } catch (Exception $e) {
            Log::error('Failed To Send OTP. Please Try Again: ' . $e->getMessage());
            return $this->serverErrorResponse(
                'Failed To Send OTP. Please Try Again'
            );
        }
    }

    public function LoginOTP(Request $request)
    {
        try {
            $validationResult = AuthValidation::LoginVerify($request);
            if ($validationResult !== true) {
                return $this->validationErrorResponse($validationResult);
            }

            // RoleType validation
            if ($request->RoleType == '1') {
                $authUser = User::where('email', $request->email)->first();
            } elseif ($request->RoleType == '2') {
                $authUser = Admin::where('email', $request->email)->first();
            } else {
                return $this->validationErrorResponse('Invalid Role Type.');
            }

            if (!$authUser) {
                return $this->notFoundResponse('Account Not Found');
            }

            if (now()->gt($authUser->otp_expires_at)) {
                return $this->unauthorizedResponse('OTP Has Expired, Please Request A New One');
            }

            if ($authUser->otp !== $request->otp) {
                return $this->unauthorizedResponse('Invalid OTP, Please Try Again.');
            }

            // Clear OTP
            $authUser->update([
                'is_verified' => true,
                'otp' => null,
                'otp_expires_at' => null,
            ]);

            // Token Expiry Times
            $accessTokenExpiry = now()->addMinutes(config('jwt.ttl'))->timestamp;
 $refreshTokenExpiry = now()->addMinutes(config('jwt.refresh_ttl'))->timestamp;
            // Access Token (no 'guard' claim)
            $accessToken = JWTAuth::claims([
                'secret_id' => $authUser->secret_id,
                'refresh' => false,
                'exp' => $accessTokenExpiry
            ])->fromUser($authUser);
 $refreshToken = JWTAuth::customClaims([
                        'secret_id' => $authUser->secret_id,
                        'guard' => 'user',
                        'refresh' => true,
                        'exp' => $refreshTokenExpiry,
                    ])->fromUser($authUser);
            // Flat response
            return $this->okResponse([
                'access_token' => $accessToken,
                        'expires_in' => $accessTokenExpiry,
                        'refresh_token' => $refreshToken,
                        'refresh_token_expires' => $refreshTokenExpiry,
                        'user_type' => $request->RoleType,
            ], 'Login Successful, Welcome To Your Dashboard.');
        } catch (Exception $e) {
            Log::error('Failed To Verify OTP, Please Try Again Later: ' . $e->getMessage());
            return $this->serverErrorResponse(
                'Failed To Verify OTP, Please Try Again Later'
            );
        }
    }
    public function RefreshToken(Request $request)
    {
        try {
            $token = $request->bearerToken();


            if (!$token) {
                return $this->unauthorizedResponse('No token provided');
            }


            $payload = JWTAuth::setToken($token)->getPayload();
            // dd($payload);
            if (!$payload->get('refresh')) {
                return $this->unauthorizedResponse('Invalid refresh token');
            }

            $guard = $payload->get('guard');
            $userId = $payload->get('sub');

            if ($guard === 'admin') {
                $user = Admin::find($userId);
            } else {
                $user = User::find($userId);
            }

            if (!$user) {
                return $this->notFoundResponse('User not found');
            }

            $newAccessTokenExpiry = now()->addMinutes(config('jwt.ttl'))->timestamp;
            $newAccessToken = JWTAuth::claims([
                'guard' => $guard,
                'secret_id' => $user->secret_id,
                'refresh' => false,
                'exp' => $newAccessTokenExpiry
            ])->fromUser($user);


            $newRefreshTokenExpiry = now()->addMinutes(config('jwt.refresh_ttl'))->timestamp;
            $newRefreshToken = JWTAuth::claims([
                'guard' => $guard,
                'refresh' => true,
                'secret_id' => $user->secret_id,
                'exp' => $newRefreshTokenExpiry
            ])->fromUser($user);


            return $this->okResponse([
                'access_token' => $newAccessToken,
                'expires_in' => $newAccessTokenExpiry,
                'refresh_token' => $newRefreshToken,
                'refresh_token_expires_in' => $newRefreshTokenExpiry
            ]);
        } catch (Exception $e) {
            Log::error('Token refresh error: ' . $e->getMessage());
            return $this->serverErrorResponse('Token refresh error');
        }
    }
    public function SendReset(Request $request)
    {
        try {
            $request->validate([
                'email' => 'required|email',
                'RoleType' => 'required|in:1,2'
            ]);

            // Explicit model lookup based on RoleType
            if ($request->RoleType == '1') {
                $authUser = User::where('email', $request->email)->first();
            } elseif ($request->RoleType == '2') {
                $authUser = Admin::where('email', $request->email)->first();
            } else {
                return $this->validationErrorResponse('Invalid Role Type.');
            }

            if (!$authUser) {
                return $this->notFoundResponse('Email Not Found. Please Check And Try Again');
            }

            $name = $authUser->full_name ?? 'User';
            $token = Str::random(64);

            // Store or update the reset token
            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $request->email],
                [
                    'token' => $token,
                    'created_at' => now()
                ]
            );

            // Construct the reset link
            $resetLink = url("/reset-password?token={$token}&email=" . urlencode($request->email));

            // Send the email
            Mail::to($request->email)->send(new ForgotPasswordMail($resetLink, $name));

            return $this->okResponse('Password Reset link Sent To Your Email');
        } catch (Exception $e) {
            Log::error('Error sending password reset link', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return $this->serverErrorResponse('There Was An Error Sending The Password Reset link');
        }
    }
    public function ResetPassword(Request $request)
    {
        try {
            $validated = $request->validate([
                'email' => 'required|email',
                'token' => 'required',
                'password' => [
                    'required',
                    'confirmed',
                    'min:8',
                    'regex:/[a-z]/',
                    'regex:/[A-Z]/',
                    'regex:/[0-9]/',
                    'regex:/[@$!%*#?&]/',
                ],
            ]);

            $record = DB::table('password_reset_tokens')
                ->where('email', $validated['email'])
                ->where('token', $validated['token'])->first();

            if (!$record) {
                return $this->badRequestResponse('Invalid Token');
            }

            if (Carbon::parse($record->created_at)->addMinutes(60)->isPast()) {
                DB::table('password_reset_tokens')->where('email', $validated['email'])->delete();
                return $this->badRequestResponse('Token Has Expired');
            }

            $user = User::where('email', $validated['email'])->first();
            $admin = Admin::where('email', $validated['email'])->first();
            $model = $user ?: $admin;

            if (!$model) {
                return $this->badRequestResponse('User Not Found');
            }

            $model->password = Hash::make($validated['password']);
            $model->password_changed_at = now();
            $model->save();

            DB::table('password_reset_tokens')->where('email', $validated['email'])->delete();

            return $this->okResponse('Password Has Been Reset Successfully');
        } catch (Exception $e) {
            Log::error('Error resetting password', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return $this->serverErrorResponse('Something Went Wrong While Resetting The Password');
        }
    }
}
