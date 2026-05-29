<?php

namespace App\Http\Controllers\Transaction;

use App\Helpers\BankValidation;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Admin;
use App\Models\User;
use App\Traits\ApiResponse;
use App\Models\WalletLedger;
use Illuminate\Support\Str;
use Exception;
use Illuminate\Support\Facades\Log;
use App\Helpers\Transaction;
use Illuminate\Support\Facades\DB;


class WalletLedgerController extends Controller
{
    use ApiResponse;
    public function TransactionForm(Request $request)
    {
        try {
            $admin = auth('admin')->user();

            if (!$admin || !in_array($admin->role, [1, 3])) {
                return $this->forbiddenResponse('Unauthorized');
            }

            $validation = Transaction::UserTransaction($request);
            if ($validation !== true) {
                return $this->validationErrorResponse($validation);
            }

            $response = DB::transaction(function () use ($request, $admin) {
                $user = User::lockForUpdate()->findOrFail($request->user_id);
                $balance = $request->balance;
                $nature = $request->transaction_nature; // '1' => credit, '2' => debit
                $nature_type = $request->transaction_type; // 1: Refund, 2: Deduction, 3: Incentive, 4: Commission, 5: Payout

                if (!in_array($nature, ['1', '2'])) {
                    throw new Exception('Invalid transaction nature');
                }

                if ($nature === '2') {
                    if ($user->amount < $balance) {
                        throw new Exception('Insufficient wallet balance');
                    }
                    $user->amount -= $balance;
                }

                if ($nature === '1') {
                    $user->amount += $balance;
                }

                if ($user->amount < 0) {
                    throw new Exception('Final balance cannot be negative');
                }

                $user->save();

                $transactionId = 'TXN-' . strtoupper(Str::random(10));
                $transactionRemark = $request->transaction_remark;

                $ledger = WalletLedger::create([
                    'user_id' => $user->id,
                    'admin_id' => $admin->id,
                    'transaction_nature' => $nature,
                    'transaction_type' => $nature_type,
                    'transaction_id' => $transactionId,
                    'transaction_remark' => $transactionRemark,
                    'balance' => $balance,
                    'avl_balance' => $user->amount,
                ]);

                return [
                    'ledger_id' => $ledger->id,
                    'user_amount' => round($user->amount, 2),
                ];
            });

            return $this->createdResponse($response, 'Transaction successful');
        } catch (Exception $e) {
            Log::error('Transaction Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Transaction failed: ' . $e->getMessage());
        }
    }

    public function UserDebit(Request $request)
    {
        try {
            /** @var \App\Models\User $authUser */
            $authUser = auth('user')->user();

            if (!in_array($authUser->buddy_type, [1, 2])) {
                return $this->forbiddenResponse('Invalid buddy type');
            }

            $balance = $request->input('balance');

            if (!$balance || !is_numeric($balance) || $balance <= 0 || $balance > 10000) {
                return $this->validationErrorResponse('Invalid balance');
            }

            $result = DB::transaction(function () use ($authUser, $balance) {
                $currentbalance = $authUser->amount ?? 0;

                if ($currentbalance < $balance) {
                    throw new Exception('Insufficient wallet balance for debit');
                }

                $transactionId = 'TXN-' . strtoupper(Str::random(10));

                $autoRemark = 'User debit transaction of ₹' . number_format($balance, 2);

                $ledger = WalletLedger::create([
                    'user_id' => $authUser->id,
                    'admin_id' => null,
                    'transaction_nature' => '2', // 2: Debit
                    'transaction_type' => '2',  // 2 = Deduction
                    'transaction_id' => $transactionId,
                    'transaction_remark' => $autoRemark,
                    'balance' => $balance,
                    'avl_balance' => $currentbalance - $balance,
                ]);

                $authUser->amount = $currentbalance - $balance;
                $authUser->save();

                return [
                    'ledger_id' => $ledger->id,
                    'wallet_balance' => round($authUser->amount, 2),
                ];
            });

            return $this->createdResponse($result, 'Transaction successful');
        } catch (Exception $e) {
            return $this->serverErrorResponse($e->getMessage());
        }
    }

    public function ReadUserDetails(Request $request, $user_id)
    {
        try {
            $admin = auth('admin')->user();
            if (!$admin || !in_array($admin->role, [1, 3])) {
                return $this->forbiddenResponse('Unauthorized');
            }

            $user = User::find($user_id);
            if (!$user) {
                return $this->notFoundResponse('User not found');
            }

            $perPage = $request->input('per_page');

            if (!is_numeric($perPage) || $perPage <= 0) {
                $perPage = null;
            }

            $query = WalletLedger::where('user_id', $user_id)
                ->with(['userdetails:id,full_name,email,phone,amount'])
                ->select([
                    'id',
                    'user_id',
                    'transaction_nature',
                    'transaction_type',
                    'transaction_remark',
                    'avl_balance',
                    'balance',
                    'created_at',
                ])
                ->orderBy('created_at', 'desc');

            if ($perPage) {
                $walletLedgers = $query->paginate($perPage);

                $walletLedgers->getCollection()->transform(function ($ledger) {
                    $ledger->makeHidden(['user_id']);
                    if ($ledger->userdetails) {
                        $ledger->userdetails->makeHidden(['id']);
                    }
                    $ledger->transaction_natures = match ($ledger->transaction_nature) {
                        '1' => 'Credit',
                        '2' => 'Debit',
                        default => 'Unknown',
                    };
                    $ledger->transaction_type_natures = match ($ledger->transaction_type) {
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

                $walletLedgers->transform(function ($ledger) {
                    $ledger->makeHidden(['user_id']);
                    if ($ledger->userdetails) {
                        $ledger->userdetails->makeHidden(['id']);
                    }
                    $ledger->transaction_natures = match ($ledger->transaction_nature) {
                        '1' => 'Credit',
                        '2' => 'Debit',
                        default => 'Unknown',
                    };
                    $ledger->transaction_type_natures = match ($ledger->transaction_type) {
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
            Log::error('Admin Read User Details Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to retrieve user details.', $e->getMessage());
        }
    }

    // public function AllTransaction(Request $request)
    // {
    //     try {
    //         $admin = auth('admin')->user();

    //         if (!$admin || !in_array($admin->role, [1, 3])) {
    //             return $this->forbiddenResponse('Unauthorized');
    //         }
    //         $validationResult = BankValidation::Userindex($request);
    //         if ($validationResult !== true) {
    //             return $this->validationErrorResponse($validationResult);
    //         }

    //         $perPage = $request->input('per_page');

    //         if (!is_numeric($perPage) || $perPage <= 0) {
    //             $perPage = null;
    //         }


    //         $query = WalletLedger::with(['userdetails:id,full_name,email,phone,amount'])
    //             ->select([
    //                 'id',
    //                 'user_id',
    //                 'transaction_nature',
    //                 'transaction_type',
    //                 'transaction_remark',
    //                 'balance',
    //                 'avl_balance',
    //                 'created_at',
    //             ])
    //             ->orderBy('created_at', 'desc');

    //         if ($request->filled('transaction_nature') && in_array($request->transaction_nature, ['1', '2'])) {
    //             $query->where('transaction_nature', $request->transaction_nature);
    //         }

    //         if ($perPage) {
    //             // Paginated data
    //             $walletLedgers = $query->paginate($perPage);

    //             $walletLedgers->getCollection()->transform(function ($ledger) {
    //                 $ledger->makeHidden(['user_id']);
    //                 if ($ledger->userdetails) {
    //                     $ledger->userdetails->makeHidden(['id']);
    //                 }
    //                 $ledger->transaction_natures = match ($ledger->transaction_nature) {
    //                     '1' => 'Credit',
    //                     '2' => 'Debit',
    //                     default => 'Unknown',
    //                 };
    //                 $ledger->transaction_type_natures = match ($ledger->transaction_type) {
    //                     '1' => 'Refund',
    //                     '2' => 'Deduction',
    //                     '3' => 'Incentive',
    //                     '4' => 'Commission',
    //                     '5' => 'Payout',
    //                     default => 'Unknown',
    //                 };
    //                 return $ledger;
    //             });

    //             return $this->okResponse($walletLedgers, 'User wallet ledger details retrieved successfully (paginated).');
    //         } else {
    //             // Full data without pagination
    //             $walletLedgers = $query->get();

    //             $walletLedgers->transform(function ($ledger) {
    //                 $ledger->makeHidden(['user_id']);
    //                 if ($ledger->userdetails) {
    //                     $ledger->userdetails->makeHidden(['id']);
    //                 }
    //                 $ledger->transaction_natures = match ($ledger->transaction_nature) {
    //                     '1' => 'Credit',
    //                     '2' => 'Debit',
    //                     default => 'Unknown',
    //                 };
    //                 $ledger->transaction_type_natures = match ($ledger->transaction_type) {
    //                     '1' => 'Refund',
    //                     '2' => 'Deduction',
    //                     '3' => 'Incentive',
    //                     '4' => 'Commission',
    //                     '5' => 'Payout',
    //                     default => 'Unknown',
    //                 };
    //                 return $ledger;
    //             });

    //             return $this->okResponse(['data' => $walletLedgers], 'User wallet ledger details retrieved successfully (all records).');
    //         }
    //     } catch (Exception $e) {
    //         Log::error('Admin User Index Error: ' . $e->getMessage());
    //         return $this->serverErrorResponse('Failed to retrieve wallet ledger list.', $e->getMessage());
    //     }
    // }
    public function AllTransaction(Request $request)
    {
        try {
            // Determine the authenticated user and role
            if (auth('admin')->check()) {
                $authUser = auth('admin')->user();
                $authRole = 'admin';
            } elseif (auth('user')->check()) {
                $authUser = auth('user')->user();
                $authRole = 'user';
            } else {
                return $this->unauthorizedResponse('Authentication Required');
            }

            // Validate request
            $validationResult = BankValidation::Userindex($request);
            if ($validationResult !== true) {
                return $this->validationErrorResponse($validationResult);
            }

            $perPage = $request->input('per_page');
            $search = $request->input('search');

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

            // Filter by transaction nature
            if ($request->filled('transaction_nature') && in_array($request->transaction_nature, ['1', '2'])) {
                $query->where('transaction_nature', $request->transaction_nature);
            }

            // Filter by mapped transaction types
            $mapTxnType = [
                'Refund' => '1',
                'Deduction' => '2',
                'Incentive' => '3',
                'Commission' => '4',
                'Payout' => '5',
            ];
            if ($request->filled('txn_type')) {
                $txnTypes = explode(',', $request->txn_type);
                $txnTypeCodes = [];
                foreach ($txnTypes as $type) {
                    $type = trim($type);
                    if (isset($mapTxnType[$type])) {
                        $txnTypeCodes[] = $mapTxnType[$type];
                    }
                }
                if (!empty($txnTypeCodes)) {
                    $query->whereIn('transaction_type', $txnTypeCodes);
                }
            }

            // Date filter
            if ($request->filled('start_date') && $request->filled('end_date')) {
                $query->whereBetween('created_at', [$request->start_date, $request->end_date]);
            }

            // User-based data limitation
            if ($authRole === 'user') {
                $query->where('user_id', $authUser->id);
            }

            // Global search (across user and transaction fields)
            if (!empty($search)) {
                $search = strtolower($search);
                $query->where(function ($q) use ($search) {
                    $q->whereHas('userdetails', function ($u) use ($search) {
                        $u->whereRaw('LOWER(full_name) LIKE ?', ["%{$search}%"])
                            ->orWhereRaw('LOWER(email) LIKE ?', ["%{$search}%"])
                            ->orWhereRaw('LOWER(phone) LIKE ?', ["%{$search}%"]);
                    });

                    // Handle human-readable mapping for transaction_nature and type
                    $natureMap = ['credit' => '1', 'debit' => '2'];
                    $typeMap = [
                        'refund' => '1',
                        'deduction' => '2',
                        'incentive' => '3',
                        'commission' => '4',
                        'payout' => '5',
                    ];

                    if (isset($natureMap[$search])) {
                        $q->orWhere('transaction_nature', $natureMap[$search]);
                    }

                    if (isset($typeMap[$search])) {
                        $q->orWhere('transaction_type', $typeMap[$search]);
                    }
                });
            }

            // Pagination or full data
            $walletLedgers = $perPage ? $query->paginate($perPage) : $query->get();

            // Format response
            $transform = function ($ledger) {
                $ledger->makeHidden(['user_id']);
                if ($ledger->userdetails) {
                    $ledger->userdetails->makeHidden(['id']);
                }
                $ledger->transaction_natures = match ($ledger->transaction_nature) {
                    '1' => 'Credit',
                    '2' => 'Debit',
                    default => 'Unknown',
                };
                $ledger->transaction_type_natures = match ($ledger->transaction_type) {
                    '1' => 'Refund',
                    '2' => 'Deduction',
                    '3' => 'Incentive',
                    '4' => 'Commission',
                    '5' => 'Payout',
                    default => 'Unknown',
                };
                return $ledger;
            };

            if ($perPage) {
                $walletLedgers->getCollection()->transform($transform);
                return $this->okResponse($walletLedgers, 'User wallet ledger details retrieved successfully (paginated).');
            } else {
                $walletLedgers = $walletLedgers->transform($transform);
                return $this->okResponse($walletLedgers, 'User wallet ledger details retrieved successfully (all records).');
            }

        } catch (Exception $e) {
            Log::error('Wallet Ledger Retrieval Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to retrieve wallet ledger list.', $e->getMessage());
        }
    }


    public function UserDetails(Request $request)
    {
        try {
            $authUser = auth('user')->user();

            if (!$authUser) {
                return $this->unauthorizedResponse('User not authenticated');
            }

            $perPage = $request->input('per_page');
            if (!is_numeric($perPage) || $perPage <= 0) {
                $perPage = null;
            }

            // Base query
            $query = WalletLedger::with(['userdetails:id,full_name,email,phone,amount'])
                ->select([
                    'id',
                    'user_id',
                    'transaction_nature',
                    'transaction_type',
                    'transaction_remark',
                    'balance',
                    'created_at',
                ])
                ->orderBy('created_at', 'desc');

            // Role-Based Access Filtering
            switch ($authUser->buddy_type) {
                case 1: // Buddy
                    $query->where('user_id', $authUser->id);
                    break;

                case 2: // Bizbuddy
                    $query->where(function ($q) use ($authUser) {
                        $q->where('user_id', $authUser->id)
                            ->orWhereIn('user_id', function ($subQ) use ($authUser) {
                                $subQ->select('id')
                                    ->from('users')
                                    ->where('parent_id', $authUser->id);
                            });
                    });
                    break;

                default:
                    return $this->badRequestResponse('Invalid buddy type.');
            }

            // Fetch data
            $walletLedgers = $perPage ? $query->paginate($perPage) : $query->get();

            // Transform
            $transform = function ($ledger) {
                $ledger->makeHidden(['user_id']);
                if ($ledger->userdetails) {
                    $ledger->userdetails->makeHidden(['id']);
                }

                $ledger->transaction_natures = match ($ledger->transaction_nature) {
                    '1' => 'Credit',
                    '2' => 'Debit',
                    default => 'Unknown',
                };

                $ledger->transaction_type_natures = match ($ledger->transaction_type) {
                    '1' => 'Refund',
                    '2' => 'Deduction',
                    '3' => 'Incentive',
                    '4' => 'Commission',
                    '5' => 'Payout',
                    default => 'Unknown',
                };

                return $ledger;
            };

            $perPage ? $walletLedgers->getCollection()->transform($transform)
                : $walletLedgers->transform($transform);

            return $this->okResponse($walletLedgers, 'User wallet ledger details retrieved successfully.');
        } catch (Exception $e) {
            Log::error('Error fetching user wallet details: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to retrieve user details.', $e->getMessage());
        }
    }

    public function WalletLedgerRowsJson(Request $request)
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
                return $this->unauthorizedResponse('Authentication Required');
            }

            // Base query with eager loading
            $query = WalletLedger::with(['userdetails', 'admin']);

            // Role-Based Access
            if ($authRole === 'user') {
                switch ($authUser->buddy_type) {
                    case 1: // Buddy
                        $query->where('user_id', $authUser->id);
                        break;
                    case 2: // Bizbuddy
                        $query->where(function ($q) use ($authUser) {
                            $q->where('user_id', $authUser->id)
                                ->orWhereIn('user_id', function ($subQuery) use ($authUser) {
                                    $subQuery->select('id')
                                        ->from('users')
                                        ->where('parent_id', $authUser->id);
                                });
                        });
                        break;

                    default:
                        return $this->badRequestResponse('Invalid buddy type.');
                }
            }

            // Execute query
            $walletLedgers = $query->get();

            // Map results
            $data = $walletLedgers->map(function ($ledger) {
                return [
                    'id' => $ledger->id,
                    'user' => $ledger->userdetails
                        ? $ledger->userdetails->full_name . ' (' . $ledger->userdetails->phone . ')'
                        : '-',
                    'admin' => $ledger->admin->name ?? '-',
                    'transaction_nature' => $ledger->transaction_nature,
                    'transaction_type' => $ledger->transaction_type,
                    'transaction_id' => $ledger->transaction_id,
                    'transaction_remark' => $ledger->transaction_remark,
                    'balance' => $ledger->balance,
                    'avl_balance' => $ledger->avl_balance,
                    'created_at' => $ledger->created_at
                        ? $ledger->created_at->format('Y-m-d H:i')
                        : '-',
                ];
            });

            return $this->okResponse($data, 'Wallet ledger data fetched successfully.');
        } catch (Exception $e) {
            Log::error('WalletLedgerRowsJson Error: ' . $e->getMessage());
            return $this->serverErrorResponse('Failed to fetch wallet ledger data.', $e->getMessage());
        }
    }
}
