<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Enquiry;


class EnquiryController extends Controller
{
    // This controller can be used to handle admin-specific enquiry functionalities
    // such as viewing, creating, or managing enquiries.

    public function List(Request $request)
    {
        try {
            $perPage = $request->input('per_page', 10);
            $contactData = Enquiry::paginate($perPage); // Use paginate directly
            return response()->json([
                'message' => 'Enquiries retrieved successfully',
                'data' => $contactData,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to retrieve enquiries: ' . $e->getMessage()
            ], 500);
        }
    }



    public function store(Request $request)
    {

        $request->validate([
            'name' => 'required|string|nullable',
            'phone' => 'required|string',
            'email' => 'email|nullable',
            'pincode' => 'string|nullable',
        ], [
            'email.required' => 'The email field is required.',
            'email.email' => 'Please enter a valid email address.',
            'phone.required' => 'The phone number is required.',
            'phone.string' => 'The phone number must be a string.',
            'name.string' => 'The name must be a string.',
            'pincode.string' => 'The pincode must be a string.',
        ]);

        $enquiry = Enquiry::create([
            'email' => $request->email,
            'phone' => $request->phone,
            'name' => $request->name,
            'pincode' => $request->pincode,
        ]);

        return response()->json([
            'message' => 'Enquiry created successfully!',
            'data' => $enquiry,
        ], 201);
    }


    public function destroy($id)
    {
        $user = auth('admin')->user();

        if (!in_array($user->role, ['1'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin can delete enquiries.'
            ], 403);
        }

        $enquiry = Enquiry::find($id);

        if (!$enquiry) {
            return response()->json([
                'error' => 'Enquiry not found.'
            ], 404);
        }

        $enquiry->delete();

        return response()->json([
            'message' => 'Enquiry deleted successfully!'
        ], 200);
    }
}
