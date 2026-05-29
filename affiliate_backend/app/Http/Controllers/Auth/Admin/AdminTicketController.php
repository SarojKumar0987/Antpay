<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Ticket;
use App\Models\TicketResponse;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use App\Notifications\AdminNotification;
use App\Services\NotificationService;

class AdminTicketController extends Controller
{
     protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }
    public function index(Request $request)
    {
        try {
            $perPage = $request->input('per_page'); // Optional per-page input

            $query = Ticket::query();

            if ($request->filled('assigned_to')) {
                $query->where('assigned_to', $request->assigned_to);
            }

            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }

            if ($request->filled('priority')) {
                $query->where('priority', $request->input('priority'));
            }

            if ($request->filled('subject')) {
                $query->where('subject', 'like', '%' . $request->input('subject') . '%');
            }

            $query->with('responses')->orderBy('created_at', 'desc');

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
        try {
            $ticket = Ticket::with('responses')->findOrFail($id);

            // Get user details with proper null checks
            $userDetails = TicketResponse::where('ticket_id', $id)
                ->where('responder_type', 'users')
                ->first();

            if ($userDetails && $userDetails->responder_id) {
                $user = User::where('id', $userDetails->responder_id)
                    ->select('full_name', 'profile_logo')
                    ->first();

                if ($user) {
                    $ticket->responder_details = $user;
                }
            }

            return response()->json([
                'status' => true,
                'message' => 'Ticket fetched successfully',
                'data' => $ticket,
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Ticket not found'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    public function assign(Request $request, $id)
    {
        try {
            $validated = $request->validate([
                'assigned_to' => 'required|exists:admins,id',
            ]);

            $ticket = Ticket::findOrFail($id);
            $ticket->assigned_to = $validated['assigned_to'];
            $ticket->save();

            return response()->json([
                'status' => true,
                'message' => 'Ticket assigned successfully',
                'data' => $ticket
            ], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Ticket not found'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    public function addResponse(Request $request, $id)
    {
        try {
            $request->validate([
                'message' => 'required|string',
                'is_internal' => 'boolean',
                'attachment' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:2048',
            ]);

            $ticket = Ticket::findOrFail($id);

            $attachmentPath = null;
            if ($request->hasFile('attachment')) {
                $attachmentPath = $request->file('attachment')->store('attachments/responses', 'public');
            }

            $response = TicketResponse::create([
                'ticket_id' => $ticket->id,
                'responder_id' => Auth::id(),
                'responder_type' => 'admin',
                'message' => $request->message,
                'is_internal' => $request->get('is_internal', false),
                'attachment' => $attachmentPath,
            ]);
             $this->notifier->notifyUser([
                'user_id' => $ticket->id,
                'identifier' => 'Admin_Ticket',
                'message' => "Admin Responed on your ticket ",
                'details' => [
                    'assigned_by' => 'admin',
                ],
            ]);
                // $user->notify(new AdminNotification($data));
            // }
            return response()->json([
                'status' => true,
                'message' => 'Response added',
                'response' => $response
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function updateStatus(Request $request, $id)
    {
        try {
            $validated = $request->validate([
                'status' => 'required|in:open,in_progress,resolved,closed',
            ]);

            $ticket = Ticket::findOrFail($id);
            $ticket->status = $validated['status'];
            $ticket->save();
              $this->notifier->notifyUser([
                // 'user_id' => $request->user_id,
                'identifier' => 'Admin_Ticket',
                'message' => "Admin Marked Your Ticket As:{$request->status }",
                'details' => [
                    'assigned_by' => 'admin',
                ],
            ]);

            return response()->json([
                'status' => true,
                'message' => 'Ticket status updated successfully',
                'data' => $ticket
            ], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Ticket not found'
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
