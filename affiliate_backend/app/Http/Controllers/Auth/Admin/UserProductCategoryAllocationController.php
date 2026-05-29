<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\UserProductCategoryAllocation;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Models\ProductCategory;

use App\Notifications\CategoryAllocatedNotification;
use Illuminate\Support\Facades\Notification;
use App\Services\NotificationService;
use Illuminate\Support\Facades\DB;
use function Laravel\Prompts\select;

class UserProductCategoryAllocationController extends Controller
{
      protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }

  public function store(Request $request)
{
    try {
        // Validate input (no unique constraint on user_id)
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'allocated_product_categories' => 'required|array',
            'allocated_product_categories.*' => 'exists:product_categories,id',
            'remarks' => 'nullable|string',
        ]);

        $user = auth('admin')->user();
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin and Support Executive can allocate categories.'
            ], 403);
        }

        $userDetails = User::select('full_name', 'email','phone', 'buddy_type', 'pan_number')
            ->where('id', $request->user_id)
            ->first();

        $userDetailsJson = $userDetails ? $userDetails->toJson() : null;

        $adminId = Auth::id();

        // Check if record exists
        $existingAllocation = UserProductCategoryAllocation::where('user_id', $request->user_id)->first();

        if ($existingAllocation) {
            // Update existing record
            $existingAllocation->update([
                'user_details' => $userDetailsJson,
                'allocated_product_categories' => $request->allocated_product_categories,
                'remarks' => $request->remarks,
                'assigned_by' => $adminId,
            ]);

            $message = 'Categories updated successfully';
            $data = $existingAllocation;
        } else {
            // Create new allocation
            $newAllocation = UserProductCategoryAllocation::create([
                'user_id' => $request->user_id,
                'user_details' => $userDetailsJson,
                'allocated_product_categories' => $request->allocated_product_categories,
                'remarks' => $request->remarks,
                'assigned_by' => $adminId,
            ]);


            $message = 'Categories allocated successfully';
            $data = $newAllocation;
        }
$categoryNames = DB::table('product_categories')
    ->whereIn('id', $request->allocated_product_categories)
    ->pluck('product_category')
    ->toArray();

// Send base notification
$this->notifier->notifyUser([
    'user_id' => $request->user_id,
    'identifier' => 'Service_Allocation',
    'message' => "A New Product Category is Assigned To You",
    'details' => [
        'assigned_by' => $adminId,
        'user_id' => $request->user_id,
        'user_details' => $userDetailsJson,
        'allocated_product_categories' => $request->allocated_product_categories,
        'remarks' => $request->remarks,
    ],
]);

// If any allocated category is 'insurance', send additional notification
if (in_array('insurance', array_map('strtolower', $categoryNames))) {
    $this->notifier->notifyUser([
        'user_id' => $request->user_id,
        'identifier' => 'lms',
        'message' => "Insurance Products are assigned to you. Please Complete your mandatory Learning.",
        'details' => [
            'assigned_by' => $adminId,
            'user_id' => $request->user_id,
            'user_details' => $userDetailsJson,
            'allocated_product_categories' => $request->allocated_product_categories,
            'remarks' => $request->remarks,
        ],
    ]);
}

        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $data
        ]);
    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'status' => false,
            'message' => $e->getMessage()
        ], 422);
    } catch (\Exception $e) {
        return response()->json([
            'status' => false,
            'message' => 'Something went wrong.'
        ], 500);
    }
}




    public function update(Request $request, $id)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'allocated_product_categories' => 'required|array',
            'allocated_product_categories.*' => 'exists:product_categories,id',
            'remarks' => 'nullable|string',
        ]);

        $user = auth('admin')->user();
        if (!$user || !in_array($user->role, ['1', '2'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin and Support Executive can update categories.'
            ], 403);
        }

        $allocation = UserProductCategoryAllocation::find($id);

        if (!$allocation) {
            return response()->json([
                'error' => 'Allocation record not found.'
            ], 404);
        }

        // Fetch only required user details
        $userDetails = User::select('full_name', 'email','phone', 'buddy_type', 'pan_number')
            ->where('id', $request->user_id)
            ->first();

        $userDetailsJson = $userDetails ? $userDetails->toJson() : null;

        $allocation->update([
            'user_id' => $request->user_id,
            'user_details' => $userDetailsJson,
            'allocated_product_categories' => $request->allocated_product_categories,
            'remarks' => $request->remarks,
        ]);
        $this->notifier->notifyUser([
                'user_id' => $request->user_id,
                'identifier' => 'Service_Allocation',
                'message' => "A New Product Category is Assigned To You " ,
                'details' => [
                    'assigned_by' => $user,
                ],
            ]);

        return response()->json([
            'status' =>true,
            'message' => 'Categories updated successfully',
            'data' => $allocation
        ]);
    }


public function destroy($id)
{


    $user = auth('admin')->user();
    if ($user->role !== '1') {
        return response()->json(['error' => 'Only Admin can delete leads.'], 403);
    }

    $allocation = UserProductCategoryAllocation::find($id);

    if (!$allocation) {
        return response()->json([
            'error' => 'Allocation record not found.'
        ], 404);
    }

    $allocation->delete();

    return response()->json(['message' => 'Categories allocation deleted successfully.']);
}
public function list(Request $request)
{
    $perPage = $request->input('per_page', null); // No pagination if not specified
    $startDate = $request->input('start_date');
    $endDate = $request->input('end_date');
    $search = $request->input('search');

    $query = UserProductCategoryAllocation::query();

    $hasFilter = false;

    // Apply date range filter if both are provided
    if ($startDate && $endDate) {
        $query->whereBetween('created_at', [$startDate, $endDate]);
        $hasFilter = true;
    }
    if ($search) {
        $query->where(function ($q) use ($search) {
            $q->where('user_id', 'like', "%{$search}%")
              ->orWhere('user_details', 'like', "%{$search}%")
              ->orWhere('allocated_product_categories', 'like', "%{$search}%")
              ->orWhere('remarks', 'like', "%{$search}%");
        });
    }

    $query->orderBy('id', 'desc');

    if($request->filled('buddy_type')){
        $query->whereHas('user', function($q) use ($request) {
            $q->where('buddy_type', $request->buddy_type);
        });
    }

    // Conditional pagination
    if ($hasFilter || $perPage) {
        $allocations = $query->paginate($perPage ?? 15);
    } else {
        $allocations = $query->get();
    }

    return response()->json([
        'status' => true,
        'message' => 'Product category allocation fetched successfully.',
        'data' => $allocations,
    ]);
}



public function show_by_id($user_id)
{
    $user = auth('admin')->user();

    if (!$user || !in_array($user->role, ['1', '2'])) {
        return response()->json([
            'error' => 'Access denied. Only Admin and Support Executive can view allocations.'
        ], 403);
    }

    $allocation = UserProductCategoryAllocation::where('user_id', $user_id)->first();

    if (!$allocation) {
        return response()->json([
            'message' => 'Product category allocation not found.',
            'data' => null
        ], 404);
    }

    return response()->json([
        'status' =>true,
        'message' => 'Product category allocation fetched successfully.',
        'data' => $allocation
    ], 200);
}
public function category_show_by_id($user_id){
     $user = auth('user')->user();
      if (!$user) {
        return response()->json([
            'error' => 'Unauthorized. Please login to continue.'
        ], 401);
    }
  $allocation = UserProductCategoryAllocation::where('user_id', $user_id)->first();

    if (!$allocation) {
        return response()->json([
            'message' => 'Product category allocation not found.',
            'data' => null
        ], 404);
    }

    return response()->json([
        'status' =>true,
        'message' => 'Product category allocation fetched successfully.',
        'data' => $allocation
    ], 200);
}

}
