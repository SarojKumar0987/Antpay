<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use App\Models\MisTxn;
use Illuminate\Http\Request;
use App\Models\LeadAdditional;
use App\Models\User;
use App\Models\WalletLedger;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Maatwebsite\Excel\Facades\Excel;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use Carbon\Carbon;
use Illuminate\Validation\ValidationException;

class MIS_TXNController extends Controller
{
    public function uploadMISData(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls,csv',
            'mapped_columns' => 'required|array',
            'product_id' => 'required|integer',
            'product_category_id' => 'required|integer',
            'product_sub_category_id' => 'required|integer',
            'status_mapping' => 'required|array',
        ]);

        $file = $request->file('file');
        $extension = strtolower($file->getClientOriginalExtension());
        $mappedColumns = $request->mapped_columns;
        $statusMap = $request->status_mapping;

        $productId = $request->product_id;
        $productCategoryId = $request->product_category_id;
        $productSubCategoryId = $request->product_sub_category_id;

        $rows = [];

        if ($extension === 'csv') {
            if (($handle = fopen($file->getRealPath(), 'r')) !== false) {
                $header = null;
                while (($row = fgetcsv($handle, 1000, ',')) !== false) {
                    if (!$header) {
                        $header = array_map('trim', $row);
                        continue;
                    }
                    if (count($header) === count($row)) {
                        $rows[] = array_combine($header, $row);
                    }
                }
                fclose($handle);
            } else {
                return response()->json(['status' => false, 'message' => 'Unable to open CSV file.'], 400);
            }
        } else {
            try {
                $rows = Excel::toCollection(null, $file)->first()->toArray();
            } catch (\Throwable $e) {
                return response()->json(['status' => false, 'message' => 'Excel read error.', 'error' => $e->getMessage()], 500);
            }

            $header = array_map('trim', $rows[0]);
            unset($rows[0]);

            $rows = array_map(function ($row) use ($header) {
                return array_combine($header, $row);
            }, $rows);
        }

        // Invert status mapping
        $statusLookup = [];
        foreach ($statusMap as $code => $labelString) {
            $labels = array_map('trim', explode(',', $labelString));
            foreach ($labels as $label) {
                $statusLookup[strtoupper($label)] = $code;
            }
        }

        DB::beginTransaction();
        $processedRecords = [];

        try {
            foreach ($rows as $index => $csvRow) {
                $data = [];

                foreach ($mappedColumns as $dbColumn => $csvColumn) {
                    if (in_array($dbColumn, ['product_id', 'product_category_id', 'product_sub_category_id'])) {
                        continue;
                    }

                    $value = $csvRow[$csvColumn] ?? null;

                    if ($dbColumn === 'date' && $value) {
                        try {
                            $value = is_numeric($value)
                                ? Carbon::instance(Date::excelToDateTimeObject($value))->format('Y-m-d')
                                : Carbon::parse($value)->format('Y-m-d');
                        } catch (\Exception $e) {
                            Log::warning("Row {$index}: Invalid date format for '{$csvColumn}' → '{$value}'");
                            $value = null;
                        }
                    }

                    $data[$dbColumn] = $value;
                }

                $data['product_id'] = $productId;
                $data['product_category_id'] = $productCategoryId;
                $data['product_sub_category_id'] = $productSubCategoryId;

                $leadName = $data['lead_name'] ?? '';
                $city = $data['city'] ?? '';
                $transactionNumber = $data['transaction_number'] ?? null;
                $statusText = strtoupper(trim($data['transaction_status'] ?? ''));
                $amount = $data['amount'] ?? null;

                $transactionStatusCode = $statusLookup[$statusText] ?? null;
                $data['transaction_status'] = $transactionStatusCode;

                if ((int)$transactionStatusCode === 4 && (empty($transactionNumber) || empty($amount))) {
                    throw ValidationException::withMessages([
                        "row_{$index}" => "Row {$index}: For status code 4, both 'transaction_number' and 'amount' are required.",
                    ]);
                }

                // Check existing record in mis_txn
                $existingTxn = DB::table('mis_txn')
                    ->where('lead_name', $leadName)
                    ->where('city', $city)
                    ->where('product_id', $productId)
                    ->where('product_category_id', $productCategoryId)
                    ->where('product_sub_category_id', $productSubCategoryId)
                    ->first();

                if ($existingTxn) {
                    DB::table('mis_txn')
                        ->where('id', $existingTxn->id)
                        ->update([
                            'transaction_number' => $transactionNumber,
                            'transaction_status' => $transactionStatusCode,
                            'transaction_remark' => $data['transaction_remark'] ?? null,
                            'amount' => $amount,
                            'updated_at' => now(),
                        ]);

                    $mappedId = $existingTxn->mapped_id;
                    if ($mappedId !== null) {
                        $this->updateLeadAdditionalData($data, $mappedId, $statusLookup);
                    }

                    $updatedTxn = DB::table('mis_txn')->where('id', $existingTxn->id)->first();
                    $processedRecords[] = (array) $updatedTxn;

                    continue;
                }

                // If no match found, map with leads and insert
                $mappedId = $this->findLeadAdditionalId($leadName, $city, $productCategoryId, $productSubCategoryId, $productId);
                $data['mapped_id'] = $mappedId;

                $created = MisTxn::create($data);
                $processedRecords[] = $created->fresh();

                if ($mappedId !== null) {
                    $this->updateLeadAdditionalData($data, $mappedId, $statusLookup);
                }
            }

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'MIS data uploaded successfully.',
                'data' => $processedRecords,
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('MIS Upload Failed: ' . $e->getMessage());

            return response()->json([
                'status' => false,
                'message' => 'Upload failed. Rolled back all changes.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    private function findLeadAdditionalId($leadName, $city, $productCategoryId, $productSubCategoryId, $productId): ?int
    {
        $leadName = trim(strtolower($leadName));
        $city = trim(strtolower($city));
        $productId = trim($productId);

        $matches = DB::table('leads')
            ->join('lead_additional_data', 'leads.id', '=', 'lead_additional_data.lead_id')
            ->whereRaw('LOWER(TRIM(leads.name)) = ?', [$leadName])
            ->whereRaw('LOWER(TRIM(leads.city)) = ?', [$city])
            ->where('leads.product_category_id', $productCategoryId)
            ->where('leads.product_sub_category_id', $productSubCategoryId)
            ->where('lead_additional_data.product_id', $productId)
            ->select('lead_additional_data.id as mapped_id', 'leads.id as lead_id')
            ->distinct()
            ->get();

        $uniqueIds = $matches->pluck('mapped_id')->unique();

        if ($uniqueIds->count() === 1) {
            $match = $matches->first();
            Log::info("Unique match found: mapped_id={$match->mapped_id}, lead_id={$match->lead_id}");
            return $match->mapped_id;
        }

        if ($uniqueIds->count() === 0) {
            Log::warning("No match found for lead_name='$leadName', city='$city', category_id=$productCategoryId, sub_category_id=$productSubCategoryId, product_id=$productId");
        } else {
            Log::warning("Multiple matches found for combination (IDs: " . $uniqueIds->implode(',') . "). Ignoring.");
        }

        return null;
    }

    private function updateLeadAdditionalData(array $insertData, int $mappedId, array $statusLookup)
    {
        $updateData = [];

        foreach (['transaction_number', 'transaction_status', 'transaction_remark', 'amount'] as $field) {
            if (array_key_exists($field, $insertData)) {
                $value = $insertData[$field];

                if ($field === 'transaction_status' && $value !== null && !is_numeric($value)) {
                    $valUpper = strtoupper(trim($value));
                    $value = $statusLookup[$valUpper] ?? null;
                }

                $updateData[$field] = $value;
            }
        }

        // Prevent null for NOT NULL columns
        if (empty($updateData['transaction_status'])) {
            Log::warning("Skipping update of lead_additional_data id {$mappedId} due to missing transaction_status.");
            return;
        }

        DB::table('lead_additional_data')
            ->where('id', $mappedId)
            ->update($updateData);

        Log::info("Updated lead_additional_data id {$mappedId} with " . json_encode($updateData));
    }

    public function getMISDataCount(Request $request)
    {
        try {
            if (!auth('admin')->check()) {
                return response()->json(['status' => false, 'message' => 'Admin authentication required.'], 401);
            }

            $query = DB::table('mis_txn')
                ->select(
                    'product_category_id',
                    'product_sub_category_id',
                    'product_id',
                    DB::raw('DATE(created_at) as created_date'),
                    DB::raw('COUNT(*) as total_count'),
                    DB::raw('COUNT(CASE WHEN mapped_id IS NOT NULL THEN 1 END) as mapped_count')
                )
                ->groupBy('product_category_id', 'product_sub_category_id', 'product_id', DB::raw('DATE(created_at)'))
                ->orderBy('created_date', 'desc');

            $perPage = (int) $request->input('per_page', 0);
            $result = $perPage > 0 ? $query->paginate($perPage) : $query->get();

            $transform = function ($item) {
                return [
                    'product_category_id' => $item->product_category_id,
                    'product_sub_category_id' => $item->product_sub_category_id,
                    'product_id' => $item->product_id,
                    'created_date' => $item->created_date,
                    'no_of_records_imported' => $item->total_count,
                    'no_of_mapped_records' => $item->mapped_count
                ];
            };

            if ($result instanceof \Illuminate\Pagination\LengthAwarePaginator) {
                $result->getCollection()->transform($transform);
                return response()->json([
                    'status' => true,
                    'message' => 'MIS Summary fetched successfully.',
                    'data' => $result
                ]);
            } else {
                $data = collect($result)->map($transform);
                return response()->json([
                    'status' => true,
                    'message' => 'MIS Summary fetched successfully.',
                    'data' => $data
                ]);
            }

        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Something went wrong.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getMISDetails(Request $request)
    {
        try {
            if (!auth('admin')->check()) {
                return response()->json(['status' => false, 'message' => 'Admin authentication required.'], 401);
            }

            $validated = $request->validate([
                'product_category_id' => 'required|integer',
                'product_sub_category_id' => 'required|integer',
                'product_id' => 'required|integer',
                'created_at' => 'required|date',
            ]);

            $query = DB::table('mis_txn')
                ->where('product_category_id', $validated['product_category_id'])
                ->where('product_sub_category_id', $validated['product_sub_category_id'])
                ->where('product_id', $validated['product_id'])
                ->whereDate('created_at', $validated['created_at'])
                ->orderBy('id', 'desc');

            $perPage = (int) $request->input('per_page', 0);
            $result = $perPage > 0 ? $query->paginate($perPage) : $query->get();

            return response()->json([
                'status' => true,
                'message' => 'MIS records fetched successfully.',
                'data' => $result
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation failed.',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Something went wrong.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getLeadMatches(Request $request)
    {
        try {
            $validated = $request->validate([
                'id' => 'nullable|integer',
                'name' => 'required|string',
                'city' => 'required|string',
                'product_id' => 'required|integer',
                'product_category_id' => 'required|integer',
                'product_sub_category_id' => 'required|integer',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation failed.',
                'errors' => $e->errors(),
            ], 422);
        }

        try {
            $name = strtolower(trim($validated['name']));
            $city = strtolower(trim($validated['city']));
            $productId = $validated['product_id'];
            $categoryId = $validated['product_category_id'];
            $subCategoryId = $validated['product_sub_category_id'];

            $query = DB::table('leads')
                ->join('lead_additional_data', 'leads.id', '=', 'lead_additional_data.lead_id')
                ->whereRaw('LOWER(TRIM(leads.name)) = ?', [$name])
                ->whereRaw('LOWER(TRIM(leads.city)) = ?', [$city])
                ->where('leads.product_category_id', $categoryId)
                ->where('leads.product_sub_category_id', $subCategoryId)
                ->where('lead_additional_data.product_id', $productId)
                ->select(
                    'leads.id as lead_id',
                    'lead_additional_data.id as lead_additional_id',
                    'leads.name as lead_name',
                    'leads.phone',
                    'leads.city',
                    'leads.product_category_id',
                    'leads.product_sub_category_id',
                    'lead_additional_data.product_id',
                    'lead_additional_data.additional_data',
                    'lead_additional_data.transaction_number',
                    'lead_additional_data.transaction_status',
                    'lead_additional_data.transaction_remark',
                    'lead_additional_data.amount'
                )
                ->orderBy('leads.id', 'desc');

            $perPage = (int) $request->input('per_page', 0);
            $results = $perPage > 0 ? $query->paginate($perPage) : $query->get();

            if (
                ($results instanceof \Illuminate\Support\Collection && $results->isEmpty()) ||
                ($results instanceof \Illuminate\Pagination\LengthAwarePaginator && $results->isEmpty())
            ) {
                return response()->json([
                    'status' => false,
                    'message' => 'No matching records found.',
                    'id' => $validated['id'] ?? null,
                ], 404);
            }

            return response()->json([
                'status' => true,
                'message' => 'Matched records retrieved successfully.',
                'id' => $validated['id'] ?? null,
                'data' => $results
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Something went wrong.',
                'error' => $e->getMessage(),
                'id' => $validated['id'] ?? null,
            ], 500);
        }
    }

    public function mapAndUpdateLeadData(Request $request)
    {
        $request->validate([
            'id' => 'required|integer|exists:mis_txn,id',
            'lead_additional_id' => 'required|integer|exists:lead_additional_data,id',
            'transaction_number' => 'nullable|string',
            'transaction_status' => 'nullable|string',
            'transaction_remark' => 'nullable|string',
            'amount' => 'nullable|numeric',
        ]);

        $transactionStatus = (int) $request->transaction_status;

        if ($transactionStatus === 4 && (empty($request->transaction_number) || empty($request->amount))) {
        throw ValidationException::withMessages([
            'transaction_number' => 'Transaction number is required when status is 4.',
            'amount' => 'Amount is required when status is 4.',
        ]);
    }

        DB::beginTransaction();

        try {
            // Step 1: Update mapped_id in mis_txn
            $misTxn = MisTxn::find($request->id);
            $misTxn->mapped_id = $request->lead_additional_id;
            $misTxn->save();

            // Step 2: Update lead_additional_data with provided values
            $leadData = LeadAdditional::find($request->lead_additional_id);

            $leadData->transaction_number = $request->transaction_number;
            $leadData->transaction_status = $request->transaction_status;
            $leadData->transaction_remark = $request->transaction_remark;
            $leadData->amount = $request->amount;

            $leadData->save();

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'Mapped and updated successfully.',
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('MIS mapping and lead update failed', ['error' => $e->getMessage()]);
            return response()->json([
                'status' => false,
                'message' => 'Failed to update.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function unmapAndResetLeadData(Request $request)
    {
        $request->validate([
            'id' => 'required|integer|exists:mis_txn,id',
            'lead_additional_id' => 'required|integer|exists:lead_additional_data,id',
        ]);

        DB::beginTransaction();

        try {
            // Step 1: Reset values in lead_additional_data
            $leadData = LeadAdditional::find($request->lead_additional_id);

            // Rollback wallet commission if transaction_number exists
            if ($leadData->transaction_number) {
                $walletEntry = WalletLedger::where('transaction_id', $leadData->transaction_number)->first();

                if ($walletEntry) {
                    $commissionAmount = $walletEntry->balance;
                    $user = User::find($leadData->user_id);

                    if ($user) {
                        $target = $user;

                        if (!empty($user->parent_id)) {
                            $parent = User::find($user->parent_id);
                            if ($parent) {
                                $target = $parent;
                            }
                        }

                        if ($target->amount >= $commissionAmount) {
                            $target->decrement('amount', $commissionAmount);
                            $walletEntry->delete();

                            Log::info("Rollback: Reverted ₹{$commissionAmount} from user_id {$target->id} for txn_id {$leadData->transaction_number}");
                        } else {
                            DB::rollBack();
                            return response()->json([
                                'status' => false,
                                'message' => "Insufficient balance to rollback commission from user_id {$target->id}."
                            ], 400);
                        }
                    } else {
                        DB::rollBack();
                        return response()->json([
                            'status' => false,
                            'message' => "User not found for rollback.",
                        ], 404);
                    }
                }
            }

            $leadData->transaction_status = 3;
            $leadData->transaction_number = null;
            $leadData->transaction_remark = null;
            $leadData->amount = null;
            $leadData->save();

            // Step 2: Nullify mapped_id in mis_txn
            $misTxn = MisTxn::find($request->id);
            $misTxn->mapped_id = null;
            $misTxn->save();

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'Lead data reset, commission rolled back, and MIS mapping removed successfully.',
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Unmapping and reset failed', ['error' => $e->getMessage()]);
            return response()->json([
                'status' => false,
                'message' => 'Operation failed.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function discardMIS(Request $request)
    {
        $request->validate([
            'id' => 'required|integer',
        ]);

        try {
            DB::beginTransaction();

            $misTxn = DB::table('mis_txn')->where('id', $request->id)->first();

            if (!$misTxn) {
                return response()->json([
                    'status' => false,
                    'message' => 'MIS Transaction not found.',
                ], 404);
            }

            if (!empty($misTxn->mapped_id)) {
                // Fetch lead data
                $leadData = DB::table('lead_additional_data')->where('id', $misTxn->mapped_id)->first();

                if ($leadData && $leadData->transaction_number) {
                    // Rollback logic
                    $walletEntry = DB::table('wallet_ledger')->where('transaction_id', $leadData->transaction_number)->first();

                    if ($walletEntry) {
                        $commissionAmount = $walletEntry->balance;
                        $user = DB::table('users')->where('id', $leadData->user_id)->first();

                        if ($user) {
                            $targetUser = $user;

                            // If user has a parent, use parent
                            if (!empty($user->parent_id)) {
                                $parent = DB::table('users')->where('id', $user->parent_id)->first();
                                if ($parent) {
                                    $targetUser = $parent;
                                }
                            }

                            if ($targetUser->amount >= $commissionAmount) {
                                // Deduct balance
                                DB::table('users')->where('id', $targetUser->id)->decrement('amount', $commissionAmount);

                                // Delete wallet ledger entry
                                DB::table('wallet_ledger')->where('id', $walletEntry->id)->delete();

                                \Log::info("Rollback: Reverted ₹{$commissionAmount} from user_id {$targetUser->id} for txn_id {$leadData->transaction_number}");
                            } else {
                                DB::rollBack();
                                return response()->json([
                                    'status' => false,
                                    'message' => "Insufficient balance to rollback commission from user_id {$targetUser->id}.",
                                ], 400);
                            }
                        } else {
                            DB::rollBack();
                            return response()->json([
                                'status' => false,
                                'message' => "User not found for rollback.",
                            ], 404);
                        }
                    }
                }

                // Reset lead_additional_data fields
                DB::table('lead_additional_data')
                    ->where('id', $misTxn->mapped_id)
                    ->update([
                        'transaction_status' => 3,
                        'amount' => null,
                        'transaction_number' => null,
                        'transaction_remark' => null,
                        'updated_at' => now(),
                    ]);
            }

            // Delete MIS record
            DB::table('mis_txn')->where('id', $request->id)->delete();

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => !empty($misTxn->mapped_id)
                    ? 'Lead additional data updated, commission rolled back, and MIS transaction deleted successfully.'
                    : 'MIS transaction deleted successfully.',
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Error in discardMIS: ' . $e->getMessage());

            return response()->json([
                'status' => false,
                'message' => 'Operation failed.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

}