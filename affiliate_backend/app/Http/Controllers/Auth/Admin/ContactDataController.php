<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ContactData;
use App\Services\NotificationService;

class ContactDataController extends Controller
{
    // CREATE
     protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }
    public function store(Request $request)
    {
        $user = auth('admin')->user();

        if (!in_array($user->role, ['1'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin can view .'
            ], 403);
        }

        $request->validate([
            'mobile' => 'required|unique:contact_data,mobile',
            'email' => 'required|email|unique:contact_data,email',
            'address' => 'required|string',
        ]);

        $contact = ContactData::create([
            'mobile' => $request->mobile,
            'email' => $request->email,
            'address' => $request->address,
        ]);
        $this->notifier->notifyUser([
                // 'user_id' => $request->user_id,
                'identifier' => 'Contactus',
                'message' => "Support Contact  Details update By Admin",
                'details' => [
                    'assigned_by' => 'admin',
                ],
            ]);
        return response()->json([
            'message' => 'Contact data saved successfully!',
            'data' => $contact,
        ], 201);
    }

    public function updatecontact(Request $request, $id)
        {
            $user = auth('admin')->user();

            if (!in_array($user->role, ['1'])) {
                return response()->json([
                    'error' => 'Access denied. Only Admin can update.'
                ], 403);
            }

            $contact = ContactData::find($id);

            if (!$contact) {
                return response()->json([
                    'error' => 'Contact not found.'
                ], 404);
            }

            $request->validate([
                'mobile' => 'required|unique:contact_data,mobile,' . $id,
                'email' => 'required|email|unique:contact_data,email,' . $id,
                'address' => 'required|string',
            ]);

            $contact->update([
                'mobile' => $request->mobile,
                'email' => $request->email,
                'address' => $request->address,
            ]);
  $this->notifier->notifyUser([
                // 'user_id' => $request->user_id,
                'identifier' => 'Contactus',
                'message' => "Support Contact  Details update By Admin",
                'details' => [
                    'assigned_by' => 'admin',
                ],
            ]);
            return response()->json([
                'message' => 'Contact data updated successfully!',
                'data' => $contact,
            ]);
    }

public function listforadmin(Request $request)
{
    $perPage = $request->input('per_page'); // If not provided, will return all
    $startDate = $request->input('start_date');
    $endDate = $request->input('end_date');

    $query = ContactData::query();

    if ($startDate && $endDate) {
        $query->whereBetween('created_at', [$startDate, $endDate]);
    }

    $query->orderBy('id', 'desc');

    // Apply pagination only if perPage is provided
    $contactData = $perPage ? $query->paginate($perPage) : $query->get();

    return response()->json([
        'message' => 'Contact data retrieved successfully!',
        'data' => $contactData
    ]);
}


    public function listforuser()
    {
        $contactData = ContactData::orderByRaw('
            CASE
                WHEN updated_at IS NOT NULL THEN updated_at
                ELSE created_at
            END DESC
        ')->first();

        return response()->json([
            'message' => 'Latest contact data retrieved successfully!',
            'data' => $contactData
        ]);
    }


    public function deletecontactdetails($id)
    {
        $user = auth('admin')->user();

        if (!in_array($user->role, ['1'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin can delete.'
            ], 403);
        }

        $contact = ContactData::find($id);

        if (!$contact) {
            return response()->json([
                'error' => 'Contact not found.'
            ], 404);
        }

        $contact->delete();

        return response()->json([
            'message' => 'Contact deleted successfully.'
        ]);
    }
}
