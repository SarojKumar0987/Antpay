<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Lms;
use App\Models\Lmstiming;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use App\Services\NotificationService;

class LmsController extends Controller
{
    protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }

    /**
     * Store a new LMS entry
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'product_category_id' => 'required|exists:product_categories,id',
            'duration'            => 'required',
            'title'               => 'required|string|max:255',
            'file'                => 'required|file|mimes:pdf,mp4,mov,avi|max:20480',
            'status'              => 'required|in:active,inactive',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'errors' => $validator->errors()], 422);
        }

        $path = $request->file('file')->store('lms_files', 'public');

        $lms = Lms::create([
            'product_category_id' => $request->product_category_id,
            'duration'            => (string)$request->duration,
            'title'               => $request->title,
            'file'                => $path,
            'status'              => $request->status,
        ]);
        $this->notifier->notifyUser([
            'identifier' => 'lms',
            'message'    => "New learning is added by Admin please check learning. ",

        ]);

        return response()->json([
            'status' => true,

            'message' => 'LMS created successfully',
            'data'    => $lms
        ], 201);
    }

    /**
     * Update existing LMS
     */
    public function update(Request $request, $id)
    {
        $user = auth('admin')->user();

        $lms = Lms::find($id);
        if (!$lms) {
            return response()->json(['error' => 'LMS record not found.'], 404);
        }

        $validator = Validator::make($request->all(), [
            'product_category_id' => 'required|exists:product_categories,id',
            'duration'            => 'required|string|min:1',
            'title'               => 'required|string|max:255',
            'file'                => [
        'nullable',
        function ($attribute, $value, $fail) use ($request) {
            if ($request->hasFile('file')) {
                // It's a file - validate mime and size
                $file = $request->file('file');
                $allowed = ['pdf', 'mp4'];
                if (!in_array($file->getClientOriginalExtension(), $allowed)) {
                    $fail("The {$attribute} must be a file of type: pdf, mp4.");
                }
                if ($file->getSize() > 20480 * 1024) {
                    $fail("The {$attribute} may not be greater than 20MB.");
                }
            } elseif (!is_string($value)) {
                $fail("The {$attribute} must be a file or a string.");
            }
        }
    ],
            'status'              => 'required|in:active,inactive',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 422);
        }

        if ($request->hasFile('file')) {
            if ($lms->file && Storage::disk('public')->exists($lms->file)) {
                Storage::disk('public')->delete($lms->file);
            }
            $path = $request->file('file')->store('lms_files', 'public');
            $lms->file = $path;
        }

        $lms->product_category_id = $request->product_category_id;
        $lms->duration            = $request->duration;
        $lms->title               = $request->title;
        $lms->status              = $request->status;
        $lms->save();

        return response()->json([
            'status' => true,
            'message' => 'LMS updated successfully.',
            'data'    => $lms
        ], 200);
    }

    /**
     * Delete LMS record
     */
    public function destroy($id)
    {
        $lms = Lms::findOrFail($id);

        if ($lms->file) {
            Storage::disk('public')->delete($lms->file);
        }

        $lms->delete();

        return response()->json([
            'success' => true,
            'status'  => 200,
            'message' => 'LMS deleted successfully'
        ]);
    }

    /**
     * Get LMS list with filters and optional pagination
     */
    public function index(Request $request)
    {
        $perPage   = $request->input('per_page', null);
        $startDate = $request->input('start_date');
        $endDate   = $request->input('end_date');
        $search    = $request->input('search');

        $query = Lms::with('productCategory');

        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [$startDate, $endDate]);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('status', 'like', "%{$search}%");
            });
        }

        $query->orderBy('id', 'desc');
        $lms = $perPage ? $query->paginate($perPage) : $query->get();

        if ($perPage) {
            $lms = $query->paginate($perPage);

            $lms->getCollection()->transform(function ($item) {
                return [
                    'id'                    => $item->id,
                    'title'                 => $item->title,
                    'duration'              => $item->duration,
                    'status'                => $item->status,
                    'file'                  => $item->file,
                    'created_at'            => $item->created_at,
                    'product_category_id'   => $item->product_category_id,
                    'product_category_name' => $item->productCategory?->product_category,
                ];
            });
        } else {
            $lms = $query->get()->map(function ($item) {
                return [
                    'id'                    => $item->id,
                    'title'                 => $item->title,
                    'duration'              => $item->duration,
                    'status'                => $item->status,
                    'file'                  => $item->file,
                    'created_at'            => $item->created_at,
                    'product_category_id'   => $item->product_category_id,
                    'product_category_name' => $item->productCategory?->product_category,
                ];
            });
        }

        return response()->json([
            'success' => true,
            'status'  => 200,
            'message' => 'LMS records fetched successfully.',
            'data'    => $lms,
        ]);
    }

    public function singleLms(Request $request, $id)
    {
        $lms = Lms::with('productCategory')->find($id);

        if (!$lms) {
            return response()->json(['error' => 'LMS record not found.'], 404);
        }

        return response()->json([
            'success' => true,
            'status'  => 200,
            'message' => 'LMS record fetched successfully.',
            'data'    => [
                'id'                    => $lms->id,
                'title'                 => $lms->title,
                'duration'              => $lms->duration,
                'status'                => $lms->status,
                'file'                  => $lms->file,
                'created_at'            => $lms->created_at,
                'product_category_id'   => $lms->product_category_id,
                'product_category_name' => $lms->productCategory?->product_category,
            ],
        ]);
    }
    public function lmstiming(Request $request)
{
    $lmsList = Lms::with([
        'productCategory',
        'timing',
        'timing.user' => function ($query) {
            $query->select('id', 'full_name', 'email', 'buddy_type', 'phone');
        }
    ])->get();

    if ($lmsList->isEmpty()) {
        return response()->json(['error' => 'No LMS records found.'], 404);
    }

    $data = $lmsList->map(function ($lms) {
        return [
            'id'                    => $lms->id,
            'product_category_id'   => $lms->product_category_id,
            'product_category_name' => $lms->productCategory?->product_category,
            "lms_id"              => $lms->id,
            'timing_title'          => $lms->timing?->title,
            'timing_category'       => $lms->timing?->category,
            "status"=> $lms->timing?->status,
            'user' => $lms->timing && $lms->timing->user ? [
                'full_name'       => $lms->timing->user->full_name,
                'email'      => $lms->timing->user->email,
                'buddy_type' => $lms->timing->user->buddy_type,
                'phone'      => $lms->timing->user->phone,
            ] : null,
        ];
    });

    return response()->json([
        'status' => true,

        'message' => 'All LMS records fetched successfully.',
        'data'    => $data,
    ]);
}

}
