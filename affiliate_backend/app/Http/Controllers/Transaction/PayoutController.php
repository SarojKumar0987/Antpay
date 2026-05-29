<?php

namespace App\Http\Controllers\Transaction;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Payout;
use App\Models\User;
use App\Models\WalletLedger;
use Illuminate\Support\Str;
use App\Helpers\Transaction;
use Illuminate\Support\Facades\DB;
use Exception;
use App\Traits\ApiResponse;

class PayoutController extends Controller
{
    use ApiResponse;

    public function PayoutStore(Request $request)
    {
        try {
            /** @var \App\Models\User $user */
            $user = auth('user')->user();

            if (!in_array($user->buddy_type, [1, 2])) {
                return $this->forbiddenResponse('Invalid buddy type');
            }

            // Validate using custom static method
            $validation = Transaction::PayoutTransaction($request);

            if (!is_array($validation)) {
                // Return first validation error if not valid
                return $this->validationErrorResponse($validation);
            }

            $validated = $validation;
            $currentBalance = $user->amount ?? 0;

            // Check sufficient balance
            if ($currentBalance < $validated['amount']) {
                return $this->validationErrorResponse(
                    'Insufficient balance. Available: ₹' . number_format($currentBalance, 2)
                );
            }

            // Begin transaction
            $payout = DB::transaction(function () use ($user, $validated, $currentBalance) {
                $payoutNumber = str_pad(mt_rand(1, 99999), 5, '0', STR_PAD_LEFT);
                $transactionId = 'PAYOUT-' . $payoutNumber;
                $debitAmount = $validated['amount'];
                $newBalance = $currentBalance - $debitAmount;

                // Update user wallet balance
                $user->update(['amount' => $newBalance]);

                // Create wallet ledger record
                WalletLedger::create([
                    'user_id'            => $user->id,
                    'admin_id'           => null,
                    'transaction_nature' => '2', // Debit
                    'transaction_type'   => '5', // Payout
                    'transaction_id'     => $transactionId,
                    'transaction_remark' => 'Payout of ₹' . number_format($debitAmount, 2) . ' requested',
                    'balance'            => $debitAmount,
                    'avl_balance'        => $newBalance,
                ]);

                // Create payout entry
                $payout = Payout::create([
                    'user_id'        => $user->id,
                    'bank_name'      => $validated['bank_name'],
                    'ifsc_code'      => $validated['ifsc_code'],
                    'bank_account'   => $validated['bank_account'],
                    'amount'         => $debitAmount,
                    'payout_txn_id' => $transactionId,
                    'status'         => '4', // Pending
                    'remarks'        => $validated['remarks'] ?? null,
                ]);

                return [
                    'payout_id'      => $payout->id,
                    'wallet_balance' => round($newBalance, 2),
                ];
            });

            return $this->createdResponse($payout, 'Payout request created successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong.', $e->getMessage());
        }
    }

    public function PayoutUpdate(Request $request, $id)
    {
        try {
            $admin = auth('admin')->user();

            if (!$admin) {
                return $this->unauthorizedResponse('Unauthorized access.');
            }

            $status = $request->input('status');
            $bankTxnId = $request->input('bank_txn_id');

            // Manual validation
            if (!in_array($status, [1, 2, 3])) {
                return $this->validationErrorResponse('Invalid status value.');
            }

            if (empty($bankTxnId) || !is_string($bankTxnId) || strlen($bankTxnId) > 50) {
                return $this->validationErrorResponse('Invalid bank_txn_id.');
            }

            $payout = Payout::with('user')->findOrFail($id);
            $user = $payout->user;
            $existingPayoutTxnId = $payout->payout_txn_id;

            DB::transaction(function () use ($payout, $user, $admin, $status, $bankTxnId, $existingPayoutTxnId) {
                $payout->status = $status;
                $payout->bank_txn_id = $bankTxnId;
                $payout->save();

                if ($status == 3) {
                    // Rejected → refund user
                    $refundAmount = $payout->amount;
                    $user->increment('amount', $refundAmount);

                    WalletLedger::create([
                        'user_id'            => $user->id,
                        'admin_id'           => $admin->id,
                        'transaction_nature' => '1', // Incoming
                        'transaction_type'   => '6', // Refund
                        'transaction_id'     => $existingPayoutTxnId,
                        'transaction_remark' => 'Payout rejected: ₹' . number_format($refundAmount, 2) . '. Refunded to user.',
                        'balance'            => $refundAmount,
                        'avl_balance'        => $user->amount,
                    ]);
                }

                if ($status == 2) {
                    // Successful → update ledger
                    $ledger = WalletLedger::where('transaction_id', $existingPayoutTxnId)->first();
                    if ($ledger) {
                        $ledger->transaction_remark = 'Payout successful. Bank Txn ID: ' . $bankTxnId;
                        $ledger->admin_id = $admin->id;
                        $ledger->save();
                    }
                }
            });

            return $this->okResponse([
                'payout_id' => $payout->id,
                'status'    => $payout->status,
            ], 'Payout status updated successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to update payout.', $e->getMessage());
        }
    }

    public function PayoutIndex(Request $request)
    {
        try {
            // Authenticate and determine role
            if (auth('admin')->check()) {
                $authUser = auth('admin')->user();
                $authRole = 'admin';
            } elseif (auth('user')->check()) {
                $authUser = auth('user')->user();
                $authRole = 'user';
            } else {
                return $this->unauthorizedResponse('Authentication Required');
            }

            // Base query
            $query = Payout::with(['user:id,full_name,phone']);

            // Role-based access
            if ($authRole === 'user') {
                switch ($authUser->buddy_type) {
                    case 1: // Buddy
                        $query->where('user_id', $authUser->id);
                        break;
                    case 2: // Bizbuddy
                        $query->where(function ($q) use ($authUser) {
                            $q->where('user_id', $authUser->id)
                                ->orWhereIn(
                                    'user_id',
                                    User::where('parent_id', $authUser->id)->pluck('id')
                                );
                        });
                        break;
                    default:
                        return $this->badRequestResponse('Invalid buddy type.');
                }
            }

            // Filters
            $perPage = $request->input('per_page', 10);
            $userName = $request->input('user_name');
            $search = $request->input('search');

            if ($userName) {
                $query->whereHas('user', function ($q) use ($userName) {
                    $q->where('full_name', 'like', "%{$userName}%");
                });
            }

            // Global search
            if ($search) {
                $search = strtolower($search);
                $query->where(function ($q) use ($search) {
                    $q->whereHas('user', function ($q2) use ($search) {
                        $q2->whereRaw('LOWER(full_name) LIKE ?', ["%{$search}%"])
                            ->orWhereRaw('LOWER(phone) LIKE ?', ["%{$search}%"]);
                    })
                        ->orWhereRaw('LOWER(bank_name) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(ifsc_code) LIKE ?', ["%{$search}%"])
                        ->orWhereRaw('LOWER(bank_account) LIKE ?', ["%{$search}%"]);
                });
            }

            // Data transform
            $transformData = function ($item) {
                $statusLabels = [
                    1 => 'In Process',
                    2 => 'Successfully',
                    3 => 'Rejected',
                    4 => 'Pending',
                ];
                return [
                    'id' => $item->id,
                    'user_name' => $item->user->full_name ?? null,
                    'phone' => $item->user->phone ?? null,
                    'bank_name' => $item->bank_name,
                    'ifsc_code' => $item->ifsc_code,
                    'bank_account' => $item->bank_account,
                    'amount' => $item->amount,
                    'payout_txn_id' => $item->payout_txn_id,
                    'bank_txn_id' => $item->bank_txn_id,
                    'status' => $statusLabels[$item->status] ?? 'Unknown',
                    'remarks' => $item->remarks,
                    'created_at' => $item->created_at->format('Y-m-d H:i:s'),
                ];
            };

            // Paginated result
            $data = $query->orderBy('created_at', 'desc')->paginate($perPage);
            $data->getCollection()->transform($transformData);

            return $this->okResponse($data, 'Fetched successfully.');

        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve payout list.', $e->getMessage());
        }
    }

    public function PayoutShow($id)
    {
        try {
            $admin = auth('admin')->user();
            if (!$admin) {
                return $this->unauthorizedResponse('Only admin access allowed.');
            }

            $payout = Payout::with(['user:id,full_name,phone'])->findOrFail($id);

            $statusLabels = [
                1 => 'In Process',
                2 => 'Successfully',
                3 => 'Rejected',
                4 => 'Pending',
            ];

            $data = [
                'id'              => $payout->id,
                'user_name'       => $payout->user->full_name ?? null,
                'phone'           => $payout->user->phone ?? null,
                'bank_name'       => $payout->bank_name,
                'ifsc_code'       => $payout->ifsc_code,
                'bank_account'    => $payout->bank_account,
                'amount'          => $payout->amount,
                'payout_txn_id'   => $payout->payout_txn_id,
                'bank_txn_id'     => $payout->bank_txn_id,
                'status'          => $statusLabels[$payout->status] ?? 'Unknown',
                'remarks'         => $payout->remarks,
                'created_at'      => $payout->created_at->format('Y-m-d H:i:s'),
            ];

            return $this->okResponse($data, 'Payout details fetched successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Failed to retrieve payout details.', $e->getMessage());
        }
    }
    public function PayoutStatusUpdate(Request $request, $id)
{
    try {
        $admin = auth('admin')->user();
        if (!$admin) {
            return $this->unauthorizedResponse('Only admin access allowed.');
        }

        // Validate input
        $validated = $request->validate([
            'status'  => 'required|in:1,2,3,4', // Only allowed values
            'remarks' => 'nullable|string|max:255',
        ]);

        $payout = Payout::findOrFail($id);

        // Update status & remarks
        $payout->status  = $validated['status'];
        $payout->remarks = $validated['remarks'] ?? $payout->remarks;
        $payout->updated_at = now();
        $payout->save();

        $statusLabels = [
            1 => 'In Process',
            2 => 'Successfully',
            3 => 'Rejected',
            4 => 'Pending',
        ];

        $data = [
            'id'            => $payout->id,
            'status'        => $statusLabels[$payout->status] ?? 'Unknown',
            'remarks'       => $payout->remarks,
            'updated_at'    => $payout->updated_at->format('Y-m-d H:i:s'),
        ];

        return $this->okResponse($data, 'Payout status updated successfully.');
    } catch (Exception $e) {
        return $this->serverErrorResponse('Failed to update payout status.', $e->getMessage());
    }
}

}
