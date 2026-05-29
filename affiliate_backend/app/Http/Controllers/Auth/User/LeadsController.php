<?php

namespace App\Http\Controllers\Auth\User;

use App\Models\Admin;
use App\Notifications\AdminNotification;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use App\Helpers\LeadValidation;
use Illuminate\Support\Facades\Log;
use App\Traits\ApiResponse;
use App\Models\Leads;
use App\Models\LeadAdditional;
use Exception;
use App\Models\ProductSubCategory;
use OpenApi\Annotations as OA;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Crypt;


class LeadsController extends Controller
{
    use ApiResponse;
    protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }



public function LeadStore(Request $request)
{
    try {
        // Step 1: Validate Input
        $validationResult = LeadValidation::LeadRegisterPhone($request);
        if ($validationResult !== true) {
            return $this->validationErrorResponse($validationResult);
        }

        $user = auth('user')->user();
        $phone = $request->phone;

        // Step 2: Delete unverified existing lead with same phone
        $existingLead = Leads::where('phone', $phone)
            ->where('is_verified', false)
            ->first();
        if ($existingLead) {
            $existingLead->delete();
        }

        // Step 3: Check if OTP (Credit Score) is required for this sub-category
        $subCategory = ProductSubCategory::find($request->product_sub_category_id);
        if (!$subCategory) {
            return $this->badRequestResponse('Invalid sub-category');
        }

        $isOtpRequired = $subCategory->credit_score_required === 'required';
        $otp = $isOtpRequired ? str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT) : null;

        // Step 4: Create new Lead
        $lead = Leads::create([
            'user_id' => $user->id,
            'phone' => $phone,
            'product_category_id' => $request->product_category_id,
            'product_sub_category_id' => $request->product_sub_category_id,
            'email' => $request->email ? Crypt::encryptString($request->email) : null,
            'name' => $request->name,
            'pan_no' =>$request->pan_no ? Crypt::encryptString($request->pan_no) : null,
            'company_name' => $request->company_name,
            'address' => $request->address,
            'pin_code' => $request->pin_code,
            'employment_status' => $request->employment_status,
            'monthly_income' => $request->monthly_income,
            'city' => $request->city,
            'state' => $request->state,
            'lead_fields' => $request->lead_fields,
            'otp' => $otp,
            'otp_expires_at' => $isOtpRequired ? now()->addMinutes(10) : null,
            'is_verified' => !$isOtpRequired,
            'application_status' => 2,
            'eligibility_status' => $request->eligibility_status ?? 0,
            'eligibility_remark' => $isOtpRequired ? null : 'Credit score not required',
        ]);

        // Step 5: Notify Admins
        $this->notifier->notifyAdmins([
            'user'       => Auth::id(),
            'identifier' => 'Lead_list',
            'message' => "A New Lead : {$request->name}({$request->phone}) is Created by user",
            'details' => [
                'user_id' => $user->id,
                'phone' => $phone,
                'product_category_id' => $request->product_category_id,
                'product_sub_category_id' => $request->product_sub_category_id,
                'name' => $request->name,
                'company_name' => $request->company_name,
                'address' => $request->address,
                'pin_code' => $request->pin_code,
                'employment_status' => $request->employment_status,
                'monthly_income' => $request->monthly_income,
                'city' => $request->city,
                'state' => $request->state,
                'lead_fields' => $request->lead_fields,
                'otp' => $otp,
                'otp_expires_at' => $isOtpRequired ? now()->addMinutes(10) : null,
                'is_verified' => !$isOtpRequired,
                'application_status' => 2,
                'eligibility_status' => $request->eligibility_status ?? 0,
                'eligibility_remark' => $isOtpRequired ? null : 'Credit score not required',
            ],
        ]);

        // Step 6: If OTP not required → Return
        if (!$isOtpRequired) {
            return $this->createdResponse([
                'lead_id' => $lead->id,
                'phone' => substr($phone, 0, 3) . 'XXXXX' . substr($phone, -2),
                'otp_required' => false,
            ], 'Lead Created and Auto-verified Successfully');
        }

        // Step 7: Send OTP via Infobip API
        $payload = [
            "messages" => [
                [
                    "from" => "ANTPAY",
                    "destinations" => [
                        ["to" => "91{$phone}"]
                    ],
                    "text" => "$otp is your OTP for verification. Do not share it with anyone.-ANTPAY - ANTWORKS",
                    "regional" => [
                        "indiaDlt" => [
                            "principalEntityId" => "1401546910000020263",
                            "contentTemplateId" => "1107175552042490877"
                        ]
                    ]
                ]
            ]
        ];

        $response = Http::withHeaders([
            'Authorization' => 'App ' . config('services.infobip.api_key'),
            'Content-Type'  => 'application/json',
            'Accept'        => 'application/json',
        ])->post(config('services.infobip.url') . '/sms/2/text/advanced', $payload);

        Log::info('Infobip Lead OTP Response', [
            'status' => $response->status(),
            'body'   => $response->body()
        ]);

        if (!$response->successful()) {
            throw new Exception('Failed to send OTP: ' . $response->body());
        }

        return $this->createdResponse([
            'lead_id' => $lead->id,
            'phone' => substr($phone, 0, 3) . 'XXXXX' . substr($phone, -2),
            'otp_required' => true,
        ], 'OTP Sent Successfully');

    } catch (Exception $e) {
        Log::error('LeadStore Error: ' . $e->getMessage());
        return $this->serverErrorResponse('Failed to create lead', $e->getMessage());
    }
}


    public function LeadStoreVerify(Request $request)
    {
        try {
            $validation = LeadValidation::LeadRegisterVerify($request);
            if ($validation !== true) {
                return $this->validationErrorResponse($validation);
            }

            $user = auth('user')->user();

            $lead = Leads::where('phone', $request->phone)
                ->where('otp', $request->otp)
                ->where('otp_expires_at', '>', now())
                ->where('user_id', $user->id)
                ->first();

            if (!$lead) {
                return $this->badRequestResponse('Invalid or expired OTP');
            }

            if ($lead->user_id !== $user->id) {
                return $this->badRequestResponse('Lead does not belong to the authenticated user');
            }

            $lead->update([
                'is_verified' => true,
                'otp' => null,
                'otp_expires_at' => null,
            ]);

            return $this->okResponse([
                'lead_id' => $lead->id,
                'phone' => substr($request->phone, 0, 3) . 'XXXXX' . substr($request->phone, -2),
            ], 'OTP Verified and Lead Updated Successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('An error occurred while verifying OTP', $e->getMessage());
        }
    }

    public function CheckLeadQualification(Request $request, $id)
    {
        try {
            $user = auth('user')->user();

            $lead = Leads::where('id', $id)
                ->where('user_id', $user->id)
                ->where('is_verified', true)
                ->first();

            if (!$lead) {
                return $this->badRequestResponse('Lead not found or not verified.');
            }

            $qualificationResult = $this->callLeadQualificationAPI($lead);

            if ($qualificationResult['success'] && isset($qualificationResult['data'])) {
                $lead->update([
                    'eligibility_status' => $qualificationResult['data']['qualified'] ? 1 : 2,
                    'eligibility_remark' => json_encode([
                        'prequalified' => $qualificationResult['data']['prequalified'],
                        'qualified' => $qualificationResult['data']['qualified'],
                        'score' => $qualificationResult['data']['score']
                    ])
                ]);

                // Add lead_id into the data array
                $qualificationResult['data']['lead_id'] = $lead->id;
            }

            return $this->okResponse(
                $qualificationResult,
                'Lead qualification check complete.'
            );
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to check lead qualification.', $e->getMessage());
        }
    }

    private function callLeadQualificationAPI($lead)
    {
        try {
            $base64LeadId = base64_encode($lead->id);

            $payload = [
                'lead_id' => $base64LeadId,
                'name' => $lead->name,
                'mobile' => $lead->phone,
                'pan' => $lead->pan_no,
                'source' => 'Antpay_affiliate'
            ];

            $response = Http::withHeaders([
                'Content-Type' => 'application/json'
            ])->withOptions([
                'verify' => false,
                'curl' => [
                    CURLOPT_RESOLVE => ['antworksmoney.com:443:10.14.1.2']
                ]
            ])->post('https://antworksmoney.com/apiserver/antapp/checkLeadQualification', $payload);

            if ($response->successful()) {
                $data = $response->json();

                return [
                    'success' => true,
                    'data' => [
                        'prequalified' => $data['prequalified'] ?? false,
                        'qualified' => $data['qualified'] ?? false,
                        'score' => $data['score'] ?? null
                    ]
                ];
            }

            return $this->serverErrorResponse(
                'API response error',
                $response->body()
            );
        } catch (Exception $e) {
            return $this->serverErrorResponse('Exception during qualification API call', $e->getMessage());
        }
    }

public function GetLeadindex(Request $request)
{
    try {
        // Authentication Check
        if (auth('admin')->check()) {
            $authUser = auth('admin')->user();
            $authRole = 'admin';
        } elseif (auth('user')->check()) {
            $authUser = auth('user')->user();
            $authRole = 'user';
        } else {
            return $this->unauthorizedResponse('Authentication Required.');
        }

        // Base Query with Eager Loading
        $leadsQuery = Leads::with([
            'user:id,full_name,phone',
            'productCategory:id,product_category',
            'productSubCategory:id,sub_category'
        ])->where('is_verified', true);

        // Role-Based Lead Access
        if ($authRole === 'user') {
            switch ($authUser->buddy_type) {
                case 1: // Buddy
                    $leadsQuery->where('user_id', $authUser->id);
                    break;

                case 2: // Bizbuddy
                    $leadsQuery->where(function ($query) use ($authUser) {
                        $query->where('user_id', $authUser->id)
                              ->orWhereHas('user', function ($q) use ($authUser) {
                                  $q->where('parent_id', $authUser->id);
                              });
                    });
                    break;

                case 3: // Bizbuddy Executive
                    $leadsQuery->where('user_id', $authUser->id);
                    break;

                default:
                    return $this->badRequestResponse('Invalid buddy type.');
            }
        }

        // Date Filter
        if ($request->filled('start_date') && $request->filled('end_date')) {
            $startDate = $request->input('start_date') . ' 00:00:00';
            $endDate = $request->input('end_date') . ' 23:59:59';
            $leadsQuery->whereBetween('created_at', [$startDate, $endDate]);
        }

        // Optional Filters
        if ($request->filled('product_category')) {
            $leadsQuery->whereHas('productCategory', function ($q) use ($request) {
                $q->where('product_category', 'like', '%' . $request->product_category . '%');
            });
        }

        if ($request->filled('product_sub_category')) {
            $leadsQuery->whereHas('productSubCategory', function ($q) use ($request) {
                $q->where('sub_category', 'like', '%' . $request->product_sub_category . '%');
            });
        }

        if ($request->filled('state')) {
            $leadsQuery->where('state', 'like', '%' . $request->state . '%');
        }

        if ($request->filled('city')) {
            $leadsQuery->where('city', 'like', '%' . $request->city . '%');
        }

        if ($request->filled('eligibility_status')) {
            $leadsQuery->where('eligibility_status', $request->eligibility_status);
        }

        if ($request->filled('application_status')) {
            $leadsQuery->where('application_status', $request->application_status);
        }

        // Super Search
        if ($request->filled('search')) {
            $search = $request->input('search');
            $normalized = str_replace(' ', '', strtolower($search));

            $eligibilityMap = [
                'eligible' => 1,
                'noteligible' => 2
            ];

            $applicationMap = [
                'new' => 1,
                'inprocess' => 2,
                'submitted' => 3,
                'progress' => 4,
                'approved' => 5,
                'rejected' => 6,
            ];

            $leadsQuery->where(function ($query) use ($search, $normalized, $eligibilityMap, $applicationMap) {
                $query->where('name', 'like', "%$search%")
                    ->orWhere('email', 'like', "%$search%")
                    ->orWhere('phone', 'like', "%$search%")
                    ->orWhere('pan_no', 'like', "%$search%")
                    ->orWhere('company_name', 'like', "%$search%")
                    ->orWhere('city', 'like', "%$search%")
                    ->orWhere('state', 'like', "%$search%")
                    ->orWhere('address', 'like', "%$search%")
                    ->orWhereHas('user', function ($q) use ($search) {
                        $q->where('full_name', 'like', "%$search%")
                          ->orWhere('phone', 'like', "%$search%");
                    })
                    ->orWhereHas('productCategory', function ($q) use ($search) {
                        $q->where('product_category', 'like', "%$search%");
                    })
                    ->orWhereHas('productSubCategory', function ($q) use ($search) {
                        $q->where('sub_category', 'like', "%$search%");
                    });

                if (isset($eligibilityMap[$normalized])) {
                    $query->orWhere('eligibility_status', $eligibilityMap[$normalized]);
                }

                if (isset($applicationMap[$normalized])) {
                    $query->orWhere('application_status', $applicationMap[$normalized]);
                }
            });
        }

        // Pagination
        $perPage = $request->input('per_page');
        $perPage = (is_numeric($perPage) && $perPage > 0) ? (int)$perPage : null;

        $leadsQuery->orderBy('created_at', 'desc');

        // Transformer with decryption
        $transformLead = function ($lead) {
            $lead->makeHidden(['otp', 'otp_expires_at', 'user_id']);

            // 🔓 Decrypt sensitive fields
            try {
                $lead->email = $lead->email ? Crypt::decryptString($lead->email) : null;
            } catch (\Exception $e) {
                $lead->email = null; // in case decryption fails
            }

            try {
                $lead->pan_no = $lead->pan_no ? Crypt::decryptString($lead->pan_no) : null;
            } catch (\Exception $e) {
                $lead->pan_no = null;
            }

            if ($lead->relationLoaded('user') && $lead->user) {
                $lead->user_by = $lead->user->full_name . ' (' . $lead->user->phone . ')';
            } else {
                $lead->user_by = null;
            }

            unset($lead->user);
            return $lead;
        };

        if ($perPage) {
            $leads = $leadsQuery->paginate($perPage);
            $leads->getCollection()->transform($transformLead);
            return $this->okResponse($leads, 'Leads retrieved successfully');
        } else {
            $leads = $leadsQuery->get();
            $leads->transform($transformLead);
            return $this->okResponse($leads, 'Leads retrieved successfully');
        }
    } catch (Exception $e) {
        return $this->serverErrorResponse('Failed to retrieve leads: ' . $e->getMessage());
    }
}


public function LeadUpdate(Request $request)
{
    try {
        // Check if admin or user is authenticated
        if (auth('admin')->check()) {
            $authUser = auth('admin')->user();
            $authRole = 'admin';
        } elseif (auth('user')->check()) {
            $authUser = auth('user')->user();
            $authRole = 'user';
        } else {
            return $this->unauthorizedResponse('Authentication Required.');
        }

        // Find the lead
        $leadQuery = Leads::query()->where('id', $request->input('lead_id'));

        // If the user is not admin, restrict to their own lead
        if ($authRole === 'user') {
            $leadQuery->where('user_id', $authUser->id);
        }

        $lead = $leadQuery->first();

        if (!$lead) {
            return $this->notFoundResponse('Lead not found.');
        }

        $updatedFields = ['lead_id' => $lead->id];

        // Define fillable fields for update
        $fillableFields = [
            'name',
            'email',
            'pan_no',
            'company_name',
            'address',
            'pin_code',
            'phone',
            'employment_status',
            'monthly_income',
            'city',
            'state',
            'product_category_id',
            'product_sub_category_id',
            'application_status',
            'application_remark',
            'lead_fields'
        ];

        // Update only changed fields
        foreach ($fillableFields as $field) {
            if ($request->filled($field)) {
                $newValue = $request->input($field);

                // 🔒 Encrypt sensitive fields before saving
                if (in_array($field, ['email', 'pan_no'])) {
                    $newValue = Crypt::encryptString($newValue);
                }

                // Only update if different
                if ($lead->$field !== $newValue) {
                    $lead->$field = $newValue;
                    $updatedFields[$field] = $request->input($field); // return plain for response
                }
            }
        }

        $lead->save();

        $this->notifier->notifyAdmins([
            'user'       => Auth::id(),
            'identifier' => 'Lead_list',
            'message' => "Lead updated : {$request->name} ({$request->phone}) by user",
            'details' => ['user_id' => $authUser->id],
        ]);

        return $this->okResponse($updatedFields, 'Lead updated successfully');
    } catch (Exception $e) {
        return $this->serverErrorResponse('An error occurred while updating the lead: ' . $e->getMessage());
    }
}

    public function LeadDelete($lead_id)
    {
        try {
            // Authentication check
            // Authentication check
            if (auth('admin')->check()) {
                $authUser = auth('admin')->user();
                $isAdmin = true;
            } elseif (auth('user')->check()) {
                $authUser = auth('user')->user();
                $isAdmin = false;
            } else {
                return $this->unauthorizedResponse('Authentication Required.');
            }

            // Find lead by role
            $lead = $isAdmin
                ? Leads::find($lead_id)
                : Leads::where('user_id', $authUser->id)->where('id', $lead_id)->first();

            if (!$lead) {
                return $this->notFoundResponse('Lead not found or not authorized.');
            }

            // Check for associated LeadAdditional records
            $hasAdditional = LeadAdditional::where('lead_id', $lead_id)->exists();
            if ($hasAdditional) {
                return $this->badRequestResponse('Cannot delete lead. Applications exist under this Lead Additional record.');
            }

            // Proceed to delete
            $lead->delete();

            return $this->okResponse(['lead_id' => $lead->id], 'Lead deleted successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('An error occurred while deleting the lead.', $e->getMessage());
        }
    }

public function LeadGetSingle($id)
{
    try {
        if (auth('admin')->check()) {
            $authUser = auth('admin')->user();
            $authRole = 'admin';
        } elseif (auth('user')->check()) {
            $authUser = auth('user')->user();
            $authRole = 'user';
        } else {
            return $this->unauthorizedResponse('Authentication Required.');
        }

        if (!$id) {
            return $this->badRequestResponse('lead_id is required.');
        }

        // Build the query
        $query = Leads::where('id', $id);

        // If user, add extra filter
        if ($authRole === 'user') {
            $query->where('user_id', $authUser->id);
        }

        // Now get the single record
        $lead = $query->first();

        if (!$lead) {
            return $this->notFoundResponse('Lead not found.');
        }

        // Hide sensitive fields
        $lead->makeHidden(['otp', 'otp_expires_at']);

        // 🔓 Decrypt sensitive fields safely
        try {
            $lead->email = $lead->email ? Crypt::decryptString($lead->email) : null;
        } catch (\Exception $e) {
            $lead->email = null;
        }

        try {
            $lead->pan_no = $lead->pan_no ? Crypt::decryptString($lead->pan_no) : null;
        } catch (\Exception $e) {
            $lead->pan_no = null;
        }

        return $this->okResponse([
            'lead' => $lead
        ], 'Lead data retrieved successfully.');
    } catch (Exception $e) {
        return $this->serverErrorResponse('Error retrieving lead.', $e->getMessage());
    }
}
    public function LeadUpdateAdmin(Request $request)
    {
        try {
            if (!auth('admin')->check()) {
                return $this->unauthorizedResponse('Admin authentication required.');
            }

            $lead = Leads::find($request->lead_id);
            if (!$lead) {
                return $this->notFoundResponse('Lead not found');
            }

            $updates = ['lead_id' => $lead->id];

            if ($request->has('application_status') && $lead->application_status !== $request->application_status) {
                $lead->application_status = $request->application_status;
                $updates['application_status'] = $lead->application_status;
            }

            if ($request->has('application_remark') && $lead->application_remark !== $request->application_remark) {
                $lead->application_remark = $request->application_remark;
                $updates['application_remark'] = $lead->application_remark;
            }

            $lead->save();
            $this->notifier->notifyUser([
                'user'       => Auth::id(),
                'user_id' => $request->user_id,
                'identifier' => 'lead_list',
                'message' => "Lead updated : {$request->name}({$request->phone}) by Admin",
                'details' => [
                    'assigned_by' => 'admin',
                ],
            ]);

            return $this->okResponse(
                $updates,
                'Lead updated successfully'
            );
        } catch (Exception $e) {
            return $this->serverErrorResponse('Update failed: ' . $e->getMessage());
        }
    }
    public function LeadsRowsJson(Request $request)
    {
        try {
            // Authenticate user
            if (auth('admin')->check()) {
                $authUser = auth('admin')->user();
                $authRole = 'admin';
            } elseif (auth('user')->check()) {
                $authUser = auth('user')->user();
                $authRole = 'user';
            } else {
                return $this->unauthorizedResponse('Authentication Required');
            }

            // Prepare query with eager loading
            $leadsQuery = Leads::with(['user', 'productCategory', 'productSubCategory'])
                ->where('is_verified', true);

            // User role-specific filtering
            if ($authRole === 'user') {
                if ($authUser->buddy_id == 2) {
                    $leadsQuery->where(function ($query) use ($authUser) {
                        $query->where('user_id', $authUser->id)
                            ->orWhereHas('user', function ($q) use ($authUser) {
                                $q->where('buddy_id', 3)->where('parents_id', $authUser->id);
                            });
                    });
                } else {
                    $leadsQuery->where('user_id', $authUser->id);
                }
            }

            // Execute query
            $leads = $leadsQuery->get();

            // Transform data into JSON format
            $data = $leads->map(function ($lead) {
                return [
                    'id' => $lead->id,
                    'user' => ($lead->user->full_name ?? '-') . ' (' . ($lead->user->phone ?? '-') . ')',
                    'name' => $lead->name,
                    'email' => $lead->email,
                    'phone' => $lead->phone,
                    'product_category' => $lead->productCategory->product_category ?? '-',
                    'sub_category' => $lead->productSubCategory->sub_category ?? '-',
                    'pan_no' => $lead->pan_no,
                    'company_name' => $lead->company_name,
                    'address' => $lead->address,
                    'pin_code' => $lead->pin_code,
                    'employment_status' => $lead->employment_status,
                    'monthly_income' => $lead->monthly_income,
                    'city' => $lead->city,
                    'state' => $lead->state,
                    'is_verified' => $lead->is_verified ? 'Yes' : 'No',
                    'logo_url' => $lead->logo ? asset('storage/' . $lead->logo) : '-',
                    'created_at' => $lead->created_at->format('Y-m-d H:i'),
                ];
            });

            return $this->okResponse($data, 'Leads data fetched successfully');
        } catch (Exception $e) {
            Log::error('LeadsRowsJson Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to fetch leads data.', $e->getMessage());
        }
    }

public function TransactionsLeads(Request $request)
{
    try {
        // Authenticate user/admin
        if (auth('admin')->check()) {
            $authUser = auth('admin')->user();
            $authRole = 'admin';
        } elseif (auth('user')->check()) {
            $authUser = auth('user')->user();
            $authRole = 'user';
        } else {
            return $this->unauthorizedResponse('Authentication Required');
        }

        // Optional pagination
        $perPage = $request->input('per_page', 10);

        // Base query with relationships
        $query = Leads::with([
            'user:id,full_name,phone',
            'productSubCategory:id,sub_category',
            'additionalData.product:id,product_name'
        ])->select([
            'id',
            'user_id',
            'name',
            'phone',
            'email',
            'pan_no',
            'product_sub_category_id',
            'application_status',
            'eligibility_status',
            'created_at'
        ]);

        if ($authRole === 'user') {
            $query->where('user_id', $authUser->id);
        }

        // Execute query with or without pagination
        if ($perPage) {
            $leadsRaw = $query->paginate($perPage);
            $leadsCollection = $leadsRaw->getCollection();
        } else {
            $leadsCollection = $query->get();
            $leadsRaw = null;
        }

        // Transform data with decryption
        $transformed = $leadsCollection->map(function ($lead) {
            $additionalData = $lead->additionalData;
            $applicationCount = $additionalData->count();

            $applicationStatus = match (true) {
                $lead->eligibility_status === 1 && $applicationCount > 0 => 'Applied',
                $lead->eligibility_status === 1 && $applicationCount === 0 => 'Not Applied',
                $lead->eligibility_status === 2 => 'Rejected',
                is_null($lead->eligibility_status) && $applicationCount === 0 => 'Not Applied',
                is_null($lead->eligibility_status) && $applicationCount > 0 => 'Applied',
                default => 'Not Required',
            };

            // 🔓 Decrypt sensitive fields (safe with try/catch)
            try {
                $email = $lead->email ? Crypt::decryptString($lead->email) : null;
            } catch (\Exception $e) {
                $email = null;
            }

            try {
                $pan = $lead->pan_no ? Crypt::decryptString($lead->pan_no) : null;
            } catch (\Exception $e) {
                $pan = null;
            }

            return [
                'id' => $lead->id,
                'user_by' => optional($lead->user)?->full_name . ' (' . optional($lead->user)?->phone . ')' ?? null,
                'lead_name' => $lead->name,
                'phone' => $lead->phone,
                'email' => $email,
                'pan_no' => $pan,
                'category_name' => optional($lead->productSubCategory)->sub_category ?? null,
                'lead_status' => match ($lead->application_status) {
                    1 => 'New',
                    2 => 'In Process',
                    3 => 'Submitted',
                    4 => 'Progress',
                    5 => 'Closed',
                    6 => 'Rejected',
                    default => null,
                },
                'eligibility_status' => match ($lead->eligibility_status) {
                    1 => 'Eligible',
                    2 => 'Not Eligible',
                    default => 'Not Required',
                },
                'application_status' => $applicationStatus,
                'no_of_applications' => $applicationCount,
                'products' => $additionalData->pluck('product.product_name')->filter()->values(),
                'created_at' => $lead->created_at->format('Y-m-d H:i:s'),
            ];
        });

        // Apply filters first
        $filtered = $transformed->filter(function ($item) use ($request) {
            return (!$request->filled('applied_for') || strtolower($item['category_name']) === strtolower($request->applied_for)) &&
                (!$request->filled('eligibility_status') || strtolower($item['eligibility_status']) === strtolower($request->eligibility_status)) &&
                (!$request->filled('lead_status') || strtolower($item['lead_status']) === strtolower($request->lead_status)) &&
                (!$request->filled('application_status') || strtolower($item['application_status']) === strtolower($request->application_status));
        })->values();

        // Apply global search on filtered data
        if ($request->filled('search')) {
            $search = strtolower($request->search);
            $filtered = $filtered->filter(function ($item) use ($search) {
                return collect([
                    $item['lead_name'],
                    $item['phone'],
                    $item['application_status'],
                    $item['eligibility_status'],
                    $item['lead_status'],
                    $item['email'],
                    $item['pan_no'],
                ])->filter(function ($value) use ($search) {
                    return stripos(strtolower((string) $value), $search) !== false;
                })->isNotEmpty();
            })->values();
        }

        // Return response with or without pagination
        if ($leadsRaw) {
            $leadsRaw->setCollection($filtered);
            return $this->okResponse($leadsRaw, 'Lead transactions fetched successfully (paginated)');
        } else {
            return $this->okResponse($filtered, 'Lead transactions fetched successfully (all records)');
        }
    } catch (Exception $e) {
        return $this->serverErrorResponse('Failed to fetch leads data.', $e->getMessage());
    }
}

public function LeadAdditionalSingle(Request $request, $id)
{
    try {
        // Authenticate user or admin
        if (auth('admin')->check()) {
            $authUser = auth('admin')->user();
            $authRole = 'admin';
        } elseif (auth('user')->check()) {
            $authUser = auth('user')->user();
            $authRole = 'user';
        } else {
            return $this->unauthorizedResponse('Authentication Required');
        }

        if (!$id) {
            return $this->badRequestResponse('lead_id is required.');
        }

        $transactionStatusMap = [
            1 => 'Pending',
            2 => 'In Progress',
            3 => 'Application Submitted',
            4 => 'Successfully Completed',
            5 => 'Rejected'
        ];

        $applicationStatusMap = [
            1 => 'New',
            2 => 'In Process',
            3 => 'Submitted',
            4 => 'Progress',
            5 => 'Approved',
            6 => 'Rejected'
        ];

        // Base query
        $query = LeadAdditional::with([
            'lead:id,name,email,pan_no,pin_code,phone,city,state,application_status,otp,otp_expires_at,product_sub_category_id',
            'product:id,product_name',
            'user:id,full_name,phone,parent_id'
        ])
            ->where('lead_id', $id)
            ->orderBy('updated_at', 'desc');

        // Role-Based Access for user
        if ($authRole === 'user') {
            switch ($authUser->buddy_type) {
                case 1: // Buddy
                case 3: // Bizbuddy Executive
                    $query->where('user_id', $authUser->id);
                    break;

                case 2: // Bizbuddy
                    $query->where(function ($q) use ($authUser) {
                        $q->where('user_id', $authUser->id)
                            ->orWhereHas('user', function ($subQ) use ($authUser) {
                                $subQ->where('parent_id', $authUser->id);
                            });
                    });
                    break;

                default:
                    return $this->badRequestResponse('Invalid buddy type.');
            }
        }

        $records = $query->get();

        // If no additional records, return lead only
        if ($records->isEmpty()) {
            $leadsData = Leads::find($id, [
                'name','email','pan_no','pin_code','phone','city','state','application_status','product_sub_category_id'
            ]);

            if ($leadsData) {
                // 🔓 Decrypt fields safely
                try {
                    $leadsData->email = $leadsData->email ? Crypt::decryptString($leadsData->email) : null;
                } catch (\Exception $e) {
                    $leadsData->email = null;
                }

                try {
                    $leadsData->pan_no = $leadsData->pan_no ? Crypt::decryptString($leadsData->pan_no) : null;
                } catch (\Exception $e) {
                    $leadsData->pan_no = null;
                }

                $subCategory = ProductSubCategory::find($leadsData->product_sub_category_id, ['id', 'sub_category']);
                $leadsData->sub_category = $subCategory ? $subCategory->sub_category : 'Unknown';
            }

            return $this->okResponse($leadsData, 'No additional data found for this lead.');
        }

        // Extract lead info from first record
        $lead = optional($records->first()->lead);

        // 🔓 Decrypt email & pan safely
        $email = null;
        $panNo = null;
        try {
            $email = $lead->email ? Crypt::decryptString($lead->email) : null;
        } catch (\Exception $e) {
            $email = null;
        }
        try {
            $panNo = $lead->pan_no ? Crypt::decryptString($lead->pan_no) : null;
        } catch (\Exception $e) {
            $panNo = null;
        }

        $leadData = [
            'id'                 => $lead->id,
            'name'               => $lead->name,
            'email'              => $email,
            'pan_no'             => $panNo,
            'pin_code'           => $lead->pin_code,
            'phone'              => $lead->phone,
            'city'               => $lead->city,
            'state'              => $lead->state,
            'application_status' => $applicationStatusMap[$lead->application_status] ?? 'Unknown',
        ];

        // Add sub_category name if available
        $subCategory = ProductSubCategory::find($lead->product_sub_category_id, ['id', 'sub_category']);
        $leadData['sub_category'] = $subCategory ? $subCategory->sub_category : 'Unknown';

        // Format products
        $products = $records->map(function ($item) use ($transactionStatusMap) {
            return [
                'id'                      => $item->id,
                'product_names'           => optional($item->product)->product_name,
                'user_by'                 => optional($item->user)
                    ? $item->user->full_name . ' (' . $item->user->phone . ')'
                    : null,
                'additional_data'         => (object) ($item->additional_data ?? []),
                'transaction_status'      => $item->transaction_status,
                'transaction_status_text' => $transactionStatusMap[$item->transaction_status] ?? 'Unknown',
                'transaction_remark'      => $item->transaction_remark,
                'amount'                  => $item->amount,
                'transaction_number'      => $item->transaction_number,
                'created_at'              => $item->created_at->toISOString()
            ];
        });

        return response()->json([
            'status'  => true,
            'message' => 'Lead additional records retrieved successfully.',
            'data'    => [
                'lead'     => $leadData,
                'products' => $products
            ]
        ]);
    } catch (Exception $e) {
        return $this->serverErrorResponse('Error retrieving lead additional data.', $e->getMessage());
    }
}

}
