<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Marquee;
class MarqueeController extends Controller
{

public function index(Request $request)
{
    try {
        $perPage = $request->input('per_page'); // Optional per-page input

$query = Marquee::orderBy('created_at', 'desc');

        $Marquee = $perPage
            ? $query->paginate($perPage)
            : $query->get();

        return response()->json([
            'status' => true,
            'message' => 'Marquee fetched successfully',
            'data' => $Marquee
        ], 200);
    } catch (\Exception $e) {
        return response()->json([
            'status' => false,
            'message' => 'Something went wrong',
            'error' => $e->getMessage()
        ], 500);
    }
}


public function show($id)
{
    $marquee = Marquee::find($id);

    if (!$marquee) {
        return response()->json([
            'status' => false,
            'message' => 'Marquee not found'
        ], 404);
    }

    return response()->json([
        'status' => true,
        'data' => $marquee
    ]);
}


   public function store(Request $request)
{
    // Validate input
    $request->validate([
        'message' => 'required|string|max:255',
        'is_active' => 'boolean'
    ]);

    // Create record
    $marquee = Marquee::create([
        'message' => $request->message,
        'is_active' => $request->is_active ?? true
    ]);

    // Return JSON response
    return response()->json([
        'success' => true,
        'message' => 'Marquee created successfully.',
        'data' => $marquee
    ], 201);
}

public function update(Request $request, $id)
{
    $request->validate([
        'message' => 'sometimes|required|string|max:255',
        'is_active' => 'sometimes|boolean'
    ]);
    $marquee = Marquee::find($id);

    if (!$marquee) {
        return response()->json([
            'success' => false,
            'message' => 'Marquee not found.'
        ], 404);
    }
    $marquee->update($request->only(['message', 'is_active']));

    return response()->json([
        'success' => true,
        'message' => 'Marquee updated successfully.',
        'data' => $marquee
    ]);
}


public function destroy($id)
{
    $marquee = Marquee::find($id);

    if (!$marquee) {
        return response()->json([
            'success' => false,
            'message' => 'Marquee not found.'
        ], 404);
    }

    $marquee->delete();

    return response()->json([
        'success' => true,
        'message' => 'Marquee deleted successfully.'
    ]);
}
}
