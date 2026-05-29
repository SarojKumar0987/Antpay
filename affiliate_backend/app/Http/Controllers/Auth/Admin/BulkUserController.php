<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use App\Models\User;
use Carbon\Carbon;

class BulkUserController extends Controller
{
    public function bulkUploads(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt',
        ]);

        $file = $request->file('file');

        // Open CSV
        if (($handle = fopen($file->getRealPath(), 'r')) !== false) {

            $header = null;
            DB::beginTransaction();

            try {
                $index = 1;
                $skipped = 0;

                while (($row = fgetcsv($handle, 1000, ',')) !== false) {
                    $index++;

                    // Skip first 2 rows
                    if ($skipped < 2) {
                        $skipped++;
                        continue;
                    }

                    if (!$header) {
                        $header = array_map('trim', $row);
                        continue;
                    }

                    $data = array_combine($header, $row);

                    // Validate mandatory fields
                    $requiredFields = ['Affiliate Full Name', 'Email', 'Phone', 'buddy_type'];
                    foreach ($requiredFields as $field) {
                        if (empty($data[$field])) {
                            throw new \Exception("Row {$index}: '{$field}' is required.");
                        }
                    }

                    // If buddy_type == 2 then parent_phone is mandatory
                    if ((int) $data['buddy_type'] === 2 && empty($data['parent_phone'])) {
                        throw new \Exception("Row {$index}: 'parent_phone' is required when buddy_type is 2.");
                    }

                    // Check if user already exists
                    $existingUser = User::where('phone', $data['Phone'])->first();
                    if ($existingUser) {
                        throw new \Exception("Row {$index}: User with phone {$data['Phone']} already exists.");
                    }
                    $parentId = null;
                    if (!empty($data['parent_phone'])) {
                        $parentUser = User::where('phone', $data['parent_phone'])->first();

                        if (!$parentUser) {
                            throw new \Exception("Row {$index}: Parent user with phone {$data['parent_phone']} not found.");
                        }

                        if (in_array((int) $data['buddy_type'], [1, 2]) && (int) $parentUser->buddy_type !== 3) {
                            throw new \Exception("Row {$index}: Only a BizBuddy Executive (buddy_type 3) can be assigned as parent.");
                        }

                        $parentId = $parentUser->id;
                    }

                    // Create new user
                    User::create([
                        'full_name' => $data['Affiliate Full Name'],
                        'email' => $data['Email'],
                        'phone' => $data['Phone'],
                        'buddy_type' => $data['buddy_type'],
                        'dob_or_incorporation' => isset($data['dob_or_incorporation']) ? Carbon::parse($data['dob_or_incorporation']) : null,
                        'gst_details' => $data['gst_details'] ?? null,
                        'aadhaar_number' => $data['aadhaar_number'] ?? null,
                        'pan_number' => $data['pan_number'] ?? null,
                        'address_proof' => $data['address_proof'] ?? null,
                        'identity_proof' => $data['identity_proof'] ?? null,
                        'profile_logo' => $data['profile_logo'] ?? null,
                        'address_line' => $data['address_line'] ?? null,
                        'state' => $data['state'] ?? null,
                        'city' => $data['city'] ?? null,
                        'pincode' => $data['pincode'] ?? null,
                        'password' => isset($data['password']) ? Hash::make($data['password']) : Hash::make(Str::random(8)),
                        'otp' => null,
                        'otp_expires_at' => null,
                        'is_verified' => false,
                        'gender' => $data['gender'] ?? null,
                        'password_changed_at' => now(),
                        'amount' => $data['amount'] ?? 0,
                        'type_id' => 1,
                        'secret_id' => Str::uuid(),
                        'created_by' => Auth::id(),
                        'parent_id' => $parentId,
                        'status' => $data['status'] ?? 'active',
                    ]);

                    $index++;
                }

                DB::commit();
                fclose($handle);

                return response()->json([
                    'status' => true,
                    'message' => 'All users imported successfully.',
                ]);
            } catch (\Exception $e) {
                DB::rollBack();
                fclose($handle);

                Log::error('Bulk Upload Failed: ' . $e->getMessage());

                return response()->json([
                    'status' => false,
                    'message' => 'Upload failed. Rolled back all changes.',
                    'error' => $e->getMessage(),
                ], 500);
            }
        }

        return response()->json([
            'status' => false,
            'message' => 'Unable to open the uploaded file.'
        ], 400);
    }
}
