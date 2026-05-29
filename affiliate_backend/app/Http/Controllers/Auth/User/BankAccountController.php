<?php

namespace App\Http\Controllers\Auth\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\UserBankAccount;
use Illuminate\Support\Facades\Auth;
use App\Helpers\BankValidation;
use App\Models\WalletLedger;
use App\Models\User;
use App\Traits\ApiResponse;
use Exception;
use Illuminate\Support\Facades\Log;
use App\Services\NotificationService;

class BankAccountController extends Controller
{
         protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }

    use ApiResponse;
    public function BankCreate(Request $request)
    {
        try {

            if (UserBankAccount::where('user_id', Auth::guard('user')->id())->exists()) {
                return $this->forbiddenResponse('Bank account exists');
            }

            if (($validation = BankValidation::BankAccount($request)) !== true) {
                return $this->validationErrorResponse($validation);
            }

            $bankAccount = UserBankAccount::create(
                array_merge(
                    $request->only(['bank_name', 'ifsc', 'account_number']),
                    ['user_id' => Auth::guard('user')->id()]
                )
            );
                $this->notifier->notifyAdmins([
                    'user'       => Auth::id(),
                    'identifier' => 'Bank_details',
                    'message' => "Bank details update by user",

                    'details' => ['bank_name' => $request->bank_name],

                ]);


            return $this->okResponse($bankAccount->id, 'Bank Account Created successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Creation failed', ['error' => $e->getMessage()]);
        }
    }
    public function BankUpdate(Request $request, $id)
    {
        try {
            $user = auth('user')->user();

            $bankAccount = UserBankAccount::where('id', $id)
                ->where('user_id', $user->id)
                ->first();

            if (!$bankAccount) {
                return $this->notFoundResponse('Bank account not found');
            }

            $fillableFields = ['bank_name', 'ifsc', 'account_number'];
            $updatedFields = [];

            foreach ($fillableFields as $field) {
                if ($request->has($field) && $bankAccount->$field !== $request->input($field)) {
                    $bankAccount->$field = $request->input($field);
                    $updatedFields[$field] = $request->input($field);
                }
            }

            $bankAccount->save();
 $this->notifier->notifyAdmins([
                    'user'       => Auth::id(),
                    'identifier' => 'Bank_details',
                    'message' => "Bank details update by user  ",
                    'details' => ['bank_name' => $request->bank_name],

                ]);
            // Build response: only ID and updated fields
            $responseData = array_merge(['id' => $bankAccount->id], $updatedFields);

            return $this->okResponse($responseData, 'Bank Account Updated Successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Update failed', ['error' => $e->getMessage()]);
        }
    }


    public function BankView(Request $request)
    {
        try {
            $user = auth('user')->user();

            $bankAccount = UserBankAccount::where('user_id', $user->id)
                ->first(['id', 'bank_name', 'account_number', 'ifsc', 'is_verified']);

            if (!$bankAccount) {
                return $this->notFoundResponse('Bank account not found');
            }

            return $this->okResponse($bankAccount, 'Bank account retrieved successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse(
                'Failed to retrieve bank account.',
                $e->getMessage()
            );
        }
    }
    public function getUserBankAccounts(Request $request)
    {
        try {
            // Admin authentication check
            if (!auth('admin')->check()) {
                return $this->unauthorizedResponse('Admin authentication required.');
            }

            // Base query
            $query = UserBankAccount::select(
                'id',
                'user_id',
                'bank_name',
                'ifsc',
                'account_number',
                'is_verified'
            )->with([
                        'alluserdata:id,full_name,email,phone'
                    ]);

            // Global search
            if ($request->filled('search')) {
                $search = strtolower($request->input('search'));

                $query->where(function ($q) use ($search) {
                    $q->whereRaw('LOWER(bank_name) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(ifsc) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(account_number) LIKE ?', ["%{$search}%"])
                        ->orWhereHas('alluserdata', function ($q2) use ($search) {
                            $q2->whereRaw('LOWER(full_name) LIKE ?', ["%{$search}%"])
                                ->orWhereRaw('LOWER(email) LIKE ?', ["%{$search}%"])
                                ->orWhereRaw('LOWER(phone) LIKE ?', ["%{$search}%"]);
                        });
                });
            }

            // Pagination
            $perPage = $request->input('per_page', 10);

            $query->orderBy('updated_at', 'desc');

            $transformData = function ($item) {
                unset($item->user_id);
                if ($item->alluserdata) {
                    unset($item->alluserdata->id);
                }
                return $item;
            };

            if ($perPage) {
                $data = $query->paginate($perPage);
                $data->getCollection()->transform($transformData);
                return $this->paginatedResponse($data, 'User Bank Account Data Fetched Successfully');
            } else {
                $data = $query->get();
                $data->transform($transformData);
                return $this->okResponse(['data' => $data], 'User Bank Account Data Fetched Successfully');
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('An error occurred while fetching data.', $e->getMessage());
        }
    }
    public function AdminSingleUserBank(Request $request)
    {
        try {
            $admin = auth('admin')->user();

            if (!$admin) {
                return $this->unauthorizedResponse('Admin authentication required');
            }

            $userId = $request->input('user_id');

            if (!$userId) {
                return $this->badRequestResponse('user_id is required');
            }

            $bankAccount = UserBankAccount::with([
                'alluserdata:id,full_name,email,phone'
            ])
                ->where('user_id', $userId)
                ->first(['id', 'user_id', 'bank_name', 'account_number', 'ifsc', 'is_verified']);

            if (!$bankAccount) {
                return $this->notFoundResponse('Bank account not found for the given user_id');
            }

            unset($bankAccount->user_id);

            if ($bankAccount->alluserdata) {
                unset($bankAccount->alluserdata->id);
            }

            return $this->okResponse($bankAccount, 'User bank account retrieved successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve user bank account.', $e->getMessage());
        }
    }

    public function BanksRowsJson(Request $request)
    {
        try {
            // Ensure the request is authenticated as admin
            if (!auth('admin')->check()) {
                return $this->unauthorizedResponse('Admin authentication required.');
            }

            // Get all bank accounts with related user data
            $bankAccounts = UserBankAccount::with(['alluserdata'])->get();

            // Transform data into structured JSON format
            $data = $bankAccounts->map(function ($account) {
                return [
                    'id' => $account->id,
                    'user' => ($account->alluserdata->full_name ?? '-') . ' (' . ($account->alluserdata->phone ?? '-') . ')',
                    'bank_name' => $account->bank_name ?? '-',
                    // 'branch_name' => $account->branch_name ?? '-',
                    'account_Number' => $account->account_Number ?? '-',
                    'ifsc' => $account->ifsc ?? '-',
                    'is_verified' => $account->is_verified ?? '-',
                    'created_at' => $account->created_at ? $account->created_at->format('Y-m-d H:i') : '-',
                ];
            });

            return $this->okResponse($data, 'Bank accounts fetched successfully.');
        } catch (Exception $e) {
            Log::error('BanksRowsJson Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to fetch bank accounts.', $e->getMessage());
        }
    }
    public function UserEarnings(Request $request)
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

            // Base WalletLedger query
            $query = WalletLedger::with(['userdetails:id,full_name,email,phone,amount'])
                ->select([
                    'id',
                    'user_id',
                    'transaction_nature',
                    'transaction_type',
                    'transaction_remark',
                    'balance',
                    'avl_balance',
                    'created_at',
                ])
                ->orderBy('created_at', 'desc');

            // Apply role-based filters
            if ($authRole === 'user') {
                switch ($authUser->buddy_type) {
                    case 1: // Buddy
                        $query->where('user_id', $authUser->id);
                        break;

                    case 2: // Bizbuddy
                        $childIds = User::where('parent_id', $authUser->id)->pluck('id')->toArray();
                        $query->where(function ($q) use ($authUser, $childIds) {
                            $q->where('user_id', $authUser->id)
                                ->orWhereIn('user_id', $childIds);
                        });
                        break;

                    case 3: // Executive Buddy
                        $query->where('user_id', $authUser->id);
                        break;

                    default:
                        return $this->badRequestResponse('Invalid buddy type.');
                }
            }

            // Filter by transaction nature
            if ($request->filled('transaction_nature') && in_array($request->transaction_nature, ['1', '2'])) {
                $query->where('transaction_nature', $request->transaction_nature);
            }

            if ($request->filled('transaction_type') && in_array($request->transaction_type, ['1', '2', '3', '4', '5'])) {
                $query->where('transaction_type', $request->transaction_type);
            }

            // Pagination handling
            $perPage = $request->input('per_page');
            if (!is_numeric($perPage) || $perPage <= 0) {
                $perPage = null;
            }

            if ($perPage) {
                $walletLedgers = $query->paginate($perPage);

                if ($walletLedgers->isEmpty()) {
                    return $this->okResponse($walletLedgers, 'No wallet ledger records found.');
                }

                $walletLedgers->getCollection()->transform(function ($ledger) {
                    $ledger->makeHidden(['user_id']);
                    if ($ledger->userdetails) {
                        $ledger->userdetails->makeHidden(['id']);
                    }
                    $ledger->transaction_nature = match ($ledger->transaction_nature) {
                        '1' => 'Credit',
                        '2' => 'Debit',
                        default => 'Unknown',
                    };
                    $ledger->transaction_type = match ($ledger->transaction_type) {
                        '1' => 'Refund',
                        '2' => 'Deduction',
                        '3' => 'Incentive',
                        '4' => 'Commission',
                        '5' => 'Payout',
                        default => 'Unknown',
                    };
                    return $ledger;
                });

                return $this->okResponse($walletLedgers, 'User wallet ledger details retrieved successfully (paginated).');
            } else {
                $walletLedgers = $query->get();

                if ($walletLedgers->isEmpty()) {
                    return $this->okResponse(['data' => []], 'No wallet ledger records found.');
                }

                $walletLedgers->transform(function ($ledger) {
                    $ledger->makeHidden(['user_id']);
                    if ($ledger->userdetails) {
                        $ledger->userdetails->makeHidden(['id']);
                    }
                    $ledger->transaction_nature = match ($ledger->transaction_nature) {
                        '1' => 'Credit',
                        '2' => 'Debit',
                        default => 'Unknown',
                    };
                    $ledger->transaction_type = match ($ledger->transaction_type) {
                        '1' => 'Refund',
                        '2' => 'Deduction',
                        '3' => 'Incentive',
                        '4' => 'Commission',
                        '5' => 'Payout',
                        default => 'Unknown',
                    };
                    return $ledger;
                });

                return $this->okResponse(['data' => $walletLedgers], 'User wallet ledger details retrieved successfully (all records).');
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve earnings.', $e->getMessage());
        }
    }
}
