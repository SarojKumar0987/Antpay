<?php

namespace App\Http\Controllers\Auth\User;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use App\Models\Leads;
use App\Helpers\LeadAdditionalData;
use App\Models\Product;
use App\Models\ProductCommission;
use App\Models\User;
use App\Models\WalletLedger;
use Illuminate\Support\Facades\DB;
use App\Models\LeadAdditional;
use Exception;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use OpenApi\Annotations as OA;
use Carbon\Carbon;
use App\Services\NotificationService;

class LeadAdditionalController extends Controller
{
      protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }
    use ApiResponse;

   public function LeadAdditionalStore(Request $request)
    {
        try {
            // Handle JSON string in additional_data
            if ($request->has('additional_data') && is_string($request->additional_data)) {
                $decoded = json_decode($request->additional_data, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $request->merge(['additional_data' => $decoded]);
                } else {
                    return $this->validationErrorResponse('Invalid JSON in additional_data');
                }
            }

            // Validate basic fields
            $validated = LeadAdditionalData::validateLeadAdditionalData($request);
            if ($validated !== true) {
                return $this->validationErrorResponse($validated);
            }

            $data = $request->all();

            // Validate additional_data format
            if ($request->has('additional_data') && !is_array($request->additional_data)) {
                return $this->validationErrorResponse('additional_data must be an array');
            }

            // Validate product
            $product = Product::find($data['product_id']);
            if (!$product) {
                return $this->notFoundResponse('Product not found.');
            }

            $customValidation = LeadAdditionalData::validateCustomFields($product, $request);
            if (is_string($customValidation)) {
                return $this->validationErrorResponse($customValidation);
            }

            $user = auth('user')->user();
            $lead = Leads::find($data['lead_id']);

            if (!$lead) {
                return $this->notFoundResponse('Lead not found.');
            }

            // Verify ownership
            if ($lead->user_id !== $user->id) {
                return $this->forbiddenResponse('Lead does not belong to the authenticated user.');
            }

            //  Check for existing record
            $existing = LeadAdditional::where('lead_id', $data['lead_id'])
                ->where('product_id', $data['product_id'])
                ->first();

            if ($existing) {
                switch ($existing->transaction_status) {
                    case '1': // Pending → Update
                        $existing->update([
                            'user_id' => $user->id,
                            'additional_data' => $data['additional_data'] ?? null,
                            'transaction_status' => $data['transaction_status'] ?? $existing->transaction_status,
                            'transaction_remark' => $data['transaction_remark'] ?? $existing->transaction_remark,
                        ]);
                        return $this->createdResponse([$existing], 'Lead Additional Data Successfully Updated');

                    case '2': // In Progress
                    case '3': // Application Submitted
                        return $this->validationErrorResponse('Cannot create or update: Application already submitted.');

                    case '4': // Completed
                    case '5': // Rejected → Create new
                        $newRecord = LeadAdditional::create([
                            'user_id' => $user->id,
                            'lead_id' => $data['lead_id'],
                            'product_id' => $data['product_id'],
                            'additional_data' => $data['additional_data'] ?? null,
                            'transaction_status' => $data['transaction_status'] ?? '1',
                            'transaction_remark' => $data['transaction_remark'] ?? null,
                        ]);

                        // Update application_status to 2 (In Process)
                        $lead->update(['application_status' => 2]);


                $this->notifier->notifyAdmins([
                                    'user'       => Auth::id(),
                                    'identifier' => 'lead_txn',
                                    'message' => "New Application is Submitted for Lead:{$request->additional_data}",
                                ]);
                        return $this->createdResponse([$newRecord], 'Lead Additional Data Successfully Created');

                    default:
                        return $this->validationErrorResponse('Invalid transaction status.');
                }
            } else {
                // No existing record → Create new
                $leadAdditionalData = LeadAdditional::create([
                    'user_id' => $user->id,
                    'lead_id' => $data['lead_id'],
                    'product_id' => $data['product_id'],
                    'additional_data' => $data['additional_data'] ?? null,
                    'transaction_status' => $data['transaction_status'] ?? '1',
                    'transaction_remark' => $data['transaction_remark'] ?? null,
                ]);

                // Update application_status to 2 (In Process)
                $lead->update(['application_status' => 2]);

                return $this->createdResponse([$leadAdditionalData], 'Lead Additional Data Successfully Created');
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('An error occurred. ' . $e->getMessage());
        }
    }

public function GetLeadAdditional(Request $request)
{
    try {
        // Auth check
        if (auth('admin')->check()) {
            $authUser = auth('admin')->user();
            $isAdmin = true;
        } elseif (auth('user')->check()) {
            $authUser = auth('user')->user();
            $isAdmin = false;
        } else {
            return $this->unauthorizedResponse('Authentication required.');
        }

        $query = LeadAdditional::select(
            'id',
            'user_id',
            'lead_id',
            'product_id',
            'additional_data',
            'transaction_status',
            'transaction_remark',
            'amount',
            'transaction_number',
            'created_at'
        )->with([
            'lead:id,name,email,pan_no,pin_code,phone,city,state,application_status,application_remark',
            'product:id,product_name',
            'user:id,full_name,phone'
        ]);

        if (!$isAdmin) {
            $query->where(function ($q) use ($authUser) {
                $q->where('user_id', $authUser->id)
                    ->orWhereIn('user_id', User::where('parent_id', $authUser->id)->pluck('id'));
            });
        }

        // Filters
        if ($request->filled('city')) {
            $query->whereHas('lead', fn($q) => $q->where('city', 'like', '%' . $request->city . '%'));
        }

        if ($request->filled('state')) {
            $query->whereHas('lead', fn($q) => $q->where('state', 'like', '%' . $request->state . '%'));
        }

        if ($request->filled('application_status')) {
            $query->whereHas('lead', fn($q) => $q->where('application_status', $request->application_status));
        }

        if ($request->filled('transaction_status')) {
            $query->where('transaction_status', $request->transaction_status);
        }

        $query->orderBy('updated_at', 'desc');

        $perPage = $request->has('per_page') ? (int) $request->input('per_page') : null;
        $isPaginated = $perPage !== null;

        $result = $isPaginated ? $query->paginate($perPage) : $query->get();

        $transform = function ($item) {
            unset($item->user_id, $item->product_id, $item->lead_id);
            if ($item->product) {
                unset($item->product->id);
            }

            $name = $item->user->full_name ?? '';
            $phone = $item->user->phone ?? '';
            $item->user_by = trim("$name ($phone)");
            $item->product_names = $item->product->product_name ?? '';
            $item->txn_status_text = match ((int) $item->transaction_status) {
                1 => 'Pending',
                2 => 'In Progress',
                3 => 'Application Submitted',
                4 => 'Successfully Completed',
                5 => 'Rejected',
                default => 'Unknown',
            };

            $leadAppStatus = optional($item->lead)->application_status;
            $item->application_status_text = match ($leadAppStatus) {
                1 => 'New',
                2 => 'In Process',
                3 => 'Submitted',
                4 => 'Progress',
                5 => 'Approved',
                6 => 'Rejected',
                default => 'Unknown',
            };

            // 🔓 Decrypt email & pan safely
            if ($item->lead) {
                try {
                    $item->lead->email = $item->lead->email ? Crypt::decryptString($item->lead->email) : null;
                } catch (\Exception $e) {
                    $item->lead->email = null;
                }

                try {
                    $item->lead->pan_no = $item->lead->pan_no ? Crypt::decryptString($item->lead->pan_no) : null;
                } catch (\Exception $e) {
                    $item->lead->pan_no = null;
                }
            }

            unset($item->user, $item->product);
            return $item;
        };

        $transformed = $isPaginated ? $result->getCollection()->map($transform) : $result->map($transform);

        // Global Search
        if ($request->filled('search')) {
            $search = strtolower($request->search);
            $transformed = $transformed->filter(function ($item) use ($search) {
                return collect([
                    $item->user_by,
                    $item->product_names,
                    optional($item->lead)->name,
                    optional($item->lead)->email,
                    optional($item->lead)->pan_no,
                    optional($item->lead)->phone,
                    optional($item->lead)->city,
                    optional($item->lead)->state,
                    optional($item->lead)->pin_code,
                    $item->txn_status_text,
                    $item->application_status_text,
                ])->filter(fn($value) => stripos(strtolower((string) $value), $search) !== false)->isNotEmpty();
            })->values();
        }

        if ($isPaginated && $result instanceof \Illuminate\Pagination\LengthAwarePaginator) {
            $result->setCollection($transformed);
            return $this->okResponse($result, 'Lead Additional records fetched successfully (paginated).');
        }

        return $this->okResponse($transformed, 'Lead Additional records fetched successfully.');
    } catch (\Exception $e) {
        Log::error('GetLeadAdditional Error: ' . $e->getMessage());
        return $this->serverErrorResponse('An error occurred while fetching data.');
    }
}


    public function UpdateAdditional(Request $request, $id)
    {
        try {
            $admin = auth('admin')->user();
            if (!$admin) return $this->unauthorizedResponse('Admin authentication required.');

            if (!$request->has('lead_id') || !$id) {
                return $this->validationErrorResponse('Lead ID and Additional record ID are required.');
            }

            $lead = Leads::with('productCategory')->find($request->lead_id);
            $leadAdditional = LeadAdditional::find($id);

            if (!$lead || !$leadAdditional) {
                return $this->notFoundResponse('Lead or additional record not found.');
            }

            $transactionStatus = $request->transaction_status;
            if (!in_array($transactionStatus, [1, 2, 3, 4, 5])) {
                return $this->validationErrorResponse('Invalid transaction status.');
            }

            // === CASE: Rollback / In-Progress / Rejected / Pending / Failed ===
            if (in_array($transactionStatus, [1, 2, 3, 5])) {
                $updateData = [
                    'transaction_status' => $transactionStatus,
                    'transaction_remark' => $request->transaction_remark ?? null,
                    'amount' => null,
                    'transaction_number' => null,
                ];

                if ($leadAdditional->transaction_status == 4 && $leadAdditional->transaction_number) {
                    $walletEntry = WalletLedger::where('transaction_id', $leadAdditional->transaction_number)->first();

                    if ($walletEntry) {
                        $commissionAmount = $walletEntry->balance;
                        $user = User::find($leadAdditional->user_id);

                        if ($user) {
                            $target = $user;

                            // Check if user is child executive and has parent
                            if (!empty($user->parent_id)) {
                                $parent = User::find($user->parent_id);
                                if ($parent) {
                                    $target = $parent; // Debit parent instead of child
                                }
                            }

                            if ($target->amount >= $commissionAmount) {
                                DB::transaction(function () use ($target, $commissionAmount, $walletEntry) {
                                    $target->decrement('amount', $commissionAmount);
                                    $walletEntry->delete();
                                });

                                Log::info("Rollback: Reverted ₹{$commissionAmount} from user_id {$target->id} for txn_id {$leadAdditional->transaction_number}");
                            } else {
                                return $this->serverErrorResponse("Insufficient balance to rollback commission from user_id {$target->id}.");
                            }
                        } else {
                            return $this->notFoundResponse("User not found for rollback.");
                        }
                    }
                }

                $original = $leadAdditional->only(array_keys($updateData));
                $leadAdditional->update($updateData);

                $updatedFields = collect($updateData)
                    ->filter(fn($value, $key) => $original[$key] !== $value)
                    ->toArray();

                $updatedFields['id'] = $leadAdditional->id;

                return $this->okResponse($updatedFields, 'Status updated. Amount and transaction number cleared.');
            }

            // === CASE: Completed ===
            if ($transactionStatus == 4) {
                if (
                    (!empty($leadAdditional->amount) || !empty($leadAdditional->transaction_number)) &&
                    ($request->has('amount') || $request->has('transaction_number'))
                ) {
                    return $this->validationErrorResponse('Amount or Transaction Number already set and cannot be updated.');
                }

                $productCategory = $lead->productCategory;
                $isCreditCard = $productCategory && $productCategory->product_category === 'Credit Card';

                if (!$request->has('transaction_number') || empty($request->transaction_number)) {
                    return $this->validationErrorResponse('Transaction Number is required.');
                }

                $duplicate = LeadAdditional::where('transaction_number', $request->transaction_number)
                    ->where('id', '!=', $leadAdditional->id)
                    ->exists();

                if ($duplicate) {
                    return $this->validationErrorResponse('Transaction Number already exists.');
                }

                if (!$isCreditCard) {
                    if (!$request->has('amount') || !is_numeric($request->amount) || $request->amount <= 0) {
                        return $this->validationErrorResponse('Valid amount is required.');
                    }
                }

                $updateData = [
                    'transaction_status' => $transactionStatus,
                    'transaction_remark' => $request->transaction_remark ?? null,
                    'transaction_number' => $request->transaction_number,
                    'amount' => $isCreditCard ? 1 : $request->amount,
                ];

                // Process commission
                $temp = clone $leadAdditional;
                $temp->fill($updateData);

                $commissionResult = $this->ProcessCommission($temp, $admin);
                if ($commissionResult !== true) {
                    return $this->serverErrorResponse('Commission failed: ' . $commissionResult);
                }

                $original = $leadAdditional->only(array_keys($updateData));
                $leadAdditional->update($updateData);

                $updatedFields = collect($updateData)
                    ->filter(fn($value, $key) => $original[$key] !== $value)
                    ->toArray();

                $updatedFields['id'] = $leadAdditional->id;
                    $this->notifier->notifyAdmins([
                                  'user'       => Auth::id(),
                                    'identifier' => 'lead_txn',
                                    'message' => "New Application is Submitted for Lead:{$request->additional_data}",
                                ]);

                return $this->okResponse($updatedFields, 'Transaction completed & commission processed.');
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('Error: ' . $e->getMessage());
        }
    }

    protected function ProcessCommission($leadAdditional, $admin)
    {
        try {
            $productId         = $leadAdditional->product_id;
            $amount            = $leadAdditional->amount;
            $userId            = $leadAdditional->user_id;
            $transactionNumber = $leadAdditional->transaction_number;

            if (!$productId) throw new Exception('Product ID missing.');
            if (!$amount || !is_numeric($amount) || $amount <= 0) throw new Exception('Invalid amount.');
            if (!$userId) throw new Exception('User ID missing.');

            // Check duplicate transaction
            if (WalletLedger::where('transaction_id', $transactionNumber)->exists()) {
                throw new Exception("Transaction Number '{$transactionNumber}' already exists.");
            }

            // Get commission details
            $commission = ProductCommission::where('product_id', $productId)
                ->where('txn_range_from', '<=', $amount)
                ->where('txn_range_to', '>=', $amount)
                ->first();

            if (!$commission) {
                throw new Exception("No commission found for Product ID: {$productId} and Amount ₹{$amount}");
            }

            // Calculate commission amount
            $commissionAmount = match ($commission->commission_type) {
                'fixed'      => $commission->commission_value,
                'percentage' => ($amount * $commission->commission_value) / 100,
                default      => throw new Exception('Unknown commission type.')
            };

            if ($commissionAmount <= 0) {
                throw new Exception('Invalid commission amount.');
            }

            DB::transaction(function () use ($userId, $admin, $transactionNumber, $commissionAmount) {
                $user = User::find($userId);
                if (!$user) throw new Exception("User not found.");

                $receiver = $user; // default receiver
                $remark = 'Commission credited to user for TXN#' . $transactionNumber;

                // Determine if parent should get credit instead
                if (!empty($user->parent_id)) {
                    $parent = User::find($user->parent_id);
                    if (!$parent) throw new Exception("Parent user not found for parent_id = {$user->parent_id}");

                    $receiver = $parent;
                    $remark = 'Parent commission for TXN#' . $transactionNumber;
                }

                $newAvlBalance = $receiver->amount + $commissionAmount;

                // Store under the original user (child), credit goes to parent
                WalletLedger::create([
                    'user_id'             => $user->id, // log under actual user, not receiver
                    'admin_id'            => $admin->id,
                    'transaction_nature'  => 1, // 1 = credit
                    'transaction_type'    => 4, // 4 = commission
                    'transaction_id'      => $transactionNumber,
                    'transaction_remark'  => $remark,
                    'balance'             => $commissionAmount,
                    'avl_balance'         => $newAvlBalance,
                ]);

                // Update parent/receiver balance
                $receiver->increment('amount', $commissionAmount);
            });

            return true;
        } catch (Exception $e) {
            return $e->getMessage();
        }
    }

    // public function LeadAdditionalUpdate(Request $request, $id)
    // {
    //     try {
    //         $user = auth('user')->user();

    //         if (!$user) {
    //             return $this->unauthorizedResponse('User authentication required');
    //         }

    //         if (!$request->has('lead_id')) {
    //             return $this->validationErrorResponse('lead_id is required.');
    //         }

    //         $lead = Leads::find($request->lead_id);
    //         if (!$lead) {
    //             return $this->notFoundResponse('Lead not found.');
    //         }

    //         $leadAdditional = LeadAdditional::find($id);
    //         if (!$leadAdditional) {
    //             return $this->notFoundResponse('Lead additional record not found.');
    //         }
    //         if ($leadAdditional->user_id !== $user->id) {
    //             return $this->unauthorizedResponse('You are not authorized to update this record.');
    //         }

    //         $updatedFields = [];

    //         if ($request->filled('product_id') && $leadAdditional->product_id !== $request->product_id) {
    //             $leadAdditional->product_id = $request->product_id;
    //             $updatedFields['product_id'] = $request->product_id;
    //         }

    //         if ($request->filled('transaction_status') && $leadAdditional->transaction_status !== $request->transaction_status) {
    //             $leadAdditional->transaction_status = $request->transaction_status;
    //             $updatedFields['transaction_status'] = $request->transaction_status;
    //         }

    //         if ($request->filled('transaction_remark') && $leadAdditional->transaction_remark !== $request->transaction_remark) {
    //             $leadAdditional->transaction_remark = $request->transaction_remark;
    //             $updatedFields['transaction_remark'] = $request->transaction_remark;
    //         }

    //         // Handle additional_data field
    //         if ($request->has('additional_data')) {
    //             $additionalDataInput = $request->input('additional_data');

    //             if (is_string($additionalDataInput)) {
    //                 $decoded = json_decode($additionalDataInput, true);
    //                 if (json_last_error() !== JSON_ERROR_NONE) {
    //                     return $this->validationErrorResponse('Invalid JSON in additional_data.');
    //                 }
    //             } elseif (is_array($additionalDataInput)) {
    //                 $decoded = $additionalDataInput;
    //             } else {
    //                 return $this->validationErrorResponse('Invalid format for additional_data.');
    //             }

    //             // Update additional_data if it is different
    //             if ($leadAdditional->additional_data !== $decoded) {
    //                 $leadAdditional->additional_data = $decoded;
    //                 $updatedFields['additional_data'] = $decoded;
    //             }
    //         }

    //         if (empty($updatedFields)) {
    //             return $this->okResponse(
    //                 ['id' => $leadAdditional->id],
    //                 'No changes made to the record.'
    //             );
    //         }

    //         $leadAdditional->save();

    //         $updatedFields['id'] = $leadAdditional->id;

    //         return $this->okResponse(
    //             $updatedFields,
    //             'Lead Additional Data Updated Successfully'
    //         );
    //     } catch (Exception $e) {
    //         return $this->serverErrorResponse('An error occurred: ' . $e->getMessage());
    //     }
    // }
    public function GetSingleLeadAdditional(Request $request)
    {
        try {
            $admin = auth('admin')->user();

            if (!$admin) {
                return $this->unauthorizedResponse('Admin authentication required');
            }

            $userId = $request->input('user_id');

            if (!$userId) {
                return $this->badRequestResponse('user_id is required.');
            }

            $leadAdditional = LeadAdditional::select(
                'id',
                'lead_id',
                'product_id',
                'additional_data',
                'transaction_status',
                'transaction_remark',
                'updated_at'
            )
                ->with([
                    'lead:id,name,email,pan_no,pin_code,phone,city,state,application_status',
                    'product:id,product_name'
                ])
                ->where('user_id', $userId)
                ->orderBy('updated_at', 'desc')
                ->get();

            if ($leadAdditional->isEmpty()) {
                return $this->notFoundResponse('No lead additional records found for this user.');
            }

            $leadAdditional->transform(function ($item) {
                unset($item->lead_id, $item->product_id);
                return $item;
            });

            return $this->okResponse($leadAdditional, 'Lead Additional records fetched successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('An error occurred while fetching the records.', $e->getMessage());
        }
    }
    public function LeadAdditionalsRowsJson(Request $request)
    {
        try {
            // Authentication check
            if (auth('admin')->check()) {
                $authUser = auth('admin')->user();
                $authRole = 'admin';
            } elseif (auth('user')->check()) {
                $authUser = auth('user')->user();
                $authRole = 'user';
            } else {
                return $this->unauthorizedResponse('Authentication required.');
            }

            // Base query with eager loading
            $query = LeadAdditional::with(['lead', 'product', 'user']);

            // Role-Based Access for users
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

            // Get records
            $leadAdditionals = $query->get();

            // Format data as JSON
            $data = $leadAdditionals->map(function ($item) {
                return [
                    'id' => $item->id,
                    'user' => ($item->user->full_name ?? '-') . ' (' . ($item->user->phone ?? '-') . ')',
                    'lead' => $item->lead->name ?? '-',
                    'product_name' => $item->product->product_name ?? '-',
                    'additional_data' => $item->additional_data ?? '-',
                    'transaction_status' => $item->transaction_status ?? '-',
                    'transaction_remark' => $item->transaction_remark ?? '-',
                    'amount' => $item->amount ?? '-',
                    'created_at' => $item->created_at ? $item->created_at->format('Y-m-d H:i') : '-',
                ];
            });

            return $this->okResponse($data, 'Lead additionals data fetched successfully.');
        } catch (Exception $e) {
            Log::error('LeadAdditionalsRowsJson Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to fetch lead additionals.', $e->getMessage());
        }
    }

    public function LeadAdditionalAmount(Request $request)
    {
        try {
            if (auth('admin')->check()) {
                $authUser = auth('admin')->user();
                $isAdmin = true;
            } elseif (auth('user')->check()) {
                $authUser = auth('user')->user();
                $isAdmin = false;
            } else {
                return $this->unauthorizedResponse('Authentication required.');
            }

            $perPage = $request->input('per_page', null);

            $query = LeadAdditional::with([
                'lead:id,id,product_category_id,product_sub_category_id,name,phone,user_id',
                'lead.productCategory:id,id,product_category',
                'lead.productSubCategory:id,id,sub_category',
                'product:id,id,product_name',
                'user:id,id,full_name,phone',
                'walletLedger' => function ($q) {
                    $q->select('id', 'user_id', 'balance', 'created_at');
                },
            ])->where('transaction_status', 4);

            // Additional role-based filtering for users (not admins)
            if (!$isAdmin) {
                switch ($authUser->buddy_type) {
                    case 1: // Buddy
                        $query->where('user_id', $authUser->id)
                            ->whereNotNull('transaction_number');
                        break;

                    case 2: // Bizbuddy
                        $query->where(function ($q) use ($authUser) {
                            $q->where('user_id', $authUser->id)
                                ->orWhereHas('user', function ($q2) use ($authUser) {
                                    $q2->where('parent_id', $authUser->id);
                                });
                        })->whereNotNull('transaction_number');
                        break;

                    case 3: // Bizbuddy Executive
                        $query->where('user_id', $authUser->id)
                            ->whereNotNull('transaction_number');
                        break;

                    default:
                        return $this->badRequestResponse('Invalid buddy type.');
                }
            }

            // Pagination or Full Collection
            $results = $perPage
                ? $query->paginate($perPage)
                : $query->get()->sortByDesc(function ($item) {
                    return optional($item->walletLedger)->created_at;
                })->values();

            // Transform the results
            $transformed = ($perPage ? $results->getCollection() : $results)->map(function ($item) {
                return [
                    'amount' => $item->amount,
                    'transaction_number' => $item->transaction_number,
                    'product_by' => $item->product->product_name ?? null,
                    'user_by' => $item->user
                        ? $item->user->full_name . ' (' . ($item->lead->phone ?? '-') . ')'
                        : null,
                    'lead' => [
                        'product_category' => $item->lead->productCategory->product_category ?? null,
                        'product_sub_category' => $item->lead->productSubCategory->sub_category ?? null,
                        'name' => $item->lead->name ?? null,
                        'phone' => $item->lead->phone ?? null,
                    ],
                    'wallet_ledger' => $item->walletLedger && $item->walletLedger->user_id == $item->user_id ? [
                        'balance' => $item->walletLedger->balance,
                        'created_at' => Carbon::parse($item->walletLedger->created_at)->format('Y-m-d H:i:s'),
                    ] : null,
                ];
            });

            // Final response
            if ($perPage) {
                $results->setCollection($transformed);
                return $this->okResponse($results, 'Paginated Lead Additional records fetched successfully');
            }

            return $this->okResponse($transformed, 'All Lead Additional records fetched successfully');
        } catch (Exception $e) {
            Log::error('LeadAdditionalAmount Error: ' . $e->getMessage());
            return $this->serverErrorResponse('An error occurred while fetching the records.', $e->getMessage());
        }
    }
}
