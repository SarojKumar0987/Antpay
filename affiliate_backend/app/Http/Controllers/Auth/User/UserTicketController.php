<?php

namespace App\Http\Controllers\Auth\User;

use App\Notifications\AdminNotification;
use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Ticket;
use App\Models\TicketResponse;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use App\Services\NotificationService;

class UserTicketController extends Controller
{
    protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }

    public function index(Request $request)
    {
        try {
            $perPage = $request->input('per_page'); // optional
            $startDate = $request->input('start_date');
            $endDate = $request->input('end_date');

            $query = Ticket::where('user_id', Auth::id())
                ->with(['responses' => function ($q) {
                    $q->where('is_internal', false)->orderBy('created_at', 'asc');
                }]);

            if ($startDate && $endDate) {
                $query->whereBetween('created_at', [$startDate, $endDate]);
            }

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



    public function store(Request $request)
    {
        try {
            $request->validate([
                'subject' => 'required|string|max:255',
                'tranjection_id' => 'nullable|max:255',
                'description' => 'required|string',
                'priority' => 'in:low,medium,high',
                'attachment' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:2048',
                'subject_ticket_id' => 'nullable|exists:Tickets_subject,id', // ✅ validation

            ]);

            $attachmentPath = null;
            if ($request->hasFile('attachment')) {
                $attachmentPath = $request->file('attachment')->store('attachments/tickets', 'public');
            }

            $ticket = Ticket::create([
                'user_id' => Auth::id(),
                'subject' => $request->subject,
                'tranjection_id' => $request->tranjection_id,
                'description' => $request->description,
                'priority' => $request->priority ?? 'medium',
                'status' => 'open',
                'attachment' => $attachmentPath,
                'subject_ticket_id' => $request->subject_ticket_id, // ✅ new field

            ]);
            // dd($ticket);
            $this->notifier->notifyAdmins([
                  'user'       => Auth::id(),
                'identifier' => 'User_Ticket',
                'message' => "A New ticket created For Admin ",
                'details' => [
                    'user_id' => Auth::id(),
                    'subject' => $request->subject,
                    'tranjection_id' => $request->tranjection_id,
                    'description' => $request->description,
                    'priority' => $request->priority ?? 'medium',
                    'status' => 'open',
                    'attachment' => $attachmentPath,
                ],
            ]);


            return response()->json([
                'status' => true,
                'message' => 'Ticket created successfully',
                'ticket' => $ticket,
            ], 201);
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
            $ticket = Ticket::where('id', $id)
                ->where('user_id', Auth::id())
                ->with(['responses' => function ($q) {
                    $q->where('is_internal', false)->orderBy('created_at', 'asc');
                }])
                ->firstOrFail();
            $AdminDetails = TicketResponse::where('ticket_id', $id)
                ->where('responder_type', 'admin')
                ->select('responder_id')
                ->first();
            if ($AdminDetails && $AdminDetails->responder_id) {
                $Admin = Admin::where('id', $AdminDetails->responder_id)->select('full_name', 'profile_image')->first();

                if ($Admin) {
                    $ticket->responder_details = $Admin;
                }
            }

            return response()->json([
                'status' => true,
                'message' => 'Ticket fetched successfully',
                'data' => $ticket
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Ticket not found',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Something went wrong',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    public function addResponse(Request $request, $ticketId)
    {
        try {
            $request->validate([
                'message' => 'required|string',
                'attachment' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:2048',
            ]);
            $ticket = Ticket::where('id', $ticketId)
                ->where('user_id', Auth::id())
                ->firstOrFail();

            $attachmentPath = null;
            if ($request->hasFile('attachment')) {
                $attachmentPath = $request->file('attachment')->store('attachments/responses', 'public');
            }

            $response = TicketResponse::create([
                'ticket_id' => $ticket->id,
                'responder_id' => Auth::id(),
                'responder_type' => 'users',
                'message' => $request->message,
                'is_internal' => false,
                'attachment' => $attachmentPath,
            ]);
            $this->notifier->notifyAdmins([
                'user'       => Auth::id(),
                'identifier' => 'User_Ticket',
                'message' => "A New ticket Response is Recived",
                'details' => [
                    'ticket_id' => $ticket->id,
                    'responder_id' => Auth::id(),
                    'responder_type' => 'users',
                    'message' => $request->message,
                    'is_internal' => false,
                    'attachment' => $attachmentPath,
                ],
            ]);


            return response()->json([
                'status' => true,
                'message' => 'Response added',
                'response' => $response,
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
            $this->notifier->notifyAdmins([
                 'user'       => Auth::id(),
                'identifier' => 'User_Ticket',
                'message' => "ticket Status change by user",
                'details' => [
                    $ticket->status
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
