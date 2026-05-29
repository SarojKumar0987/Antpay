<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tickets_subject;
use Illuminate\Http\Request;
class TicketController extends Controller
{

     public function store(Request $request)
    {
        $validated = $request->validate([
            'message'  => 'required|string',
            'priority' => 'nullable|in:low,medium,high',
            'active'   => 'nullable|boolean',
        ]);
        $ticket = Tickets_subject::create([

            'message'  => $validated['message'],
            'priority' => $validated['priority'] ?? 'medium',
            'active'   => $validated['active'] ?? true,
        ]);
        return response()->json([
            'status' => true,
            'message' => 'created subject successfully',
            'data'    => $ticket
        ], 201);
    }

public function index(Request $request)
{
    try {
        $perPage = $request->input('per_page'); // Optional per-page input

        $query = Tickets_subject::orderBy('created_at', 'desc');


        $tickets = $perPage
            ? $query->paginate($perPage)
            : $query->get();

        return response()->json([
            'status' => true,
            'message' => 'Tickets fetched successfully',
            'data' => $tickets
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
    $ticket = Tickets_subject::find($id);

    if (!$ticket) {
        return response()->json([
            'status' => false,
            'message' => 'subject not found',
        ], 404);
    }

    return response()->json([
        'status' => true,
        'message' => 'success',
        'data'    => $ticket
    ], 200);
}

    public function destroy($id)
    {
        $ticket = Tickets_subject::find($id);
        if (!$ticket) {
            return response()->json([
                'status' => false,
                'message' => 'subject not found',
            ], 404);
        }
        $ticket->delete();
        return response()->json([
            'status' => true,
            'message' => 'subject deleted successfully',
        ], 200);
    }

    public function update(Request $request, $id)
    {
        $ticket = Tickets_subject::find($id);
        if (!$ticket) {
            return response()->json([
                'status' => false,
                'message' => 'subject not found',
            ], 404);
        }
        $validated = $request->validate([
            'message'  => 'sometimes|required|string',
            'priority' => 'sometimes|nullable|in:low,medium,high',
            'active'   => 'sometimes|nullable|boolean',
        ]);
        $ticket->update($validated);
        return response()->json([
            'status' => true,
            'message' => 'subject updated successfully',
            'data'    => $ticket
        ], 200);
    }
}
