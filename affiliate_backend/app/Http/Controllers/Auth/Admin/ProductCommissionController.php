<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ProductCommission;
use App\Models\UserProductCategoryAllocation;
use Exception;
use App\Models\ProductCategory;
use App\Models\ProductSubCategory;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use App\Traits\ApiResponse;
use App\Services\NotificationService;

class ProductCommissionController extends Controller
{
      protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }
    use ApiResponse;

    public function index(Request $request)
    {
        try {
            // Authentication check
            if (auth('admin')->check()) {
                $authUser = auth('admin')->user();
                $authRole = 'admin';
            } elseif (auth('user')->check()) {
                $authUser = auth('user')->user();
                $authRole = 'user';
            } else {
                return $this->unauthorizedResponse('Authentication Required');
            }

            $perPage    = $request->input('per_page');
            $startDate  = $request->input('start_date');
            $endDate    = $request->input('end_date');
            $search     = $request->input('search');

            $query = ProductCommission::with([
                'productCategory:id,product_category',
                'productSubCategory:id,sub_category',
                'product:id,product_name'
            ]);

            // User-specific category filtering
            if ($authRole === 'user') {
                $allocation = UserProductCategoryAllocation::where('user_id', $authUser->id)->first();

                if (!$allocation) {
                    return $this->okResponse([], 'No category allocation found for this user');
                }

                $rawCategories = $allocation->allocated_product_categories;
                $categories = [];

                if (is_string($rawCategories)) {
                    $decoded = json_decode($rawCategories, true);
                    if (json_last_error() === JSON_ERROR_NONE) {
                        $categories = is_array($decoded) ? $decoded : (is_numeric($decoded) ? [$decoded] : []);
                    } else {
                        $categories = array_filter(array_map('trim', explode(',', $rawCategories)), 'is_numeric');
                    }
                } elseif (is_array($rawCategories)) {
                    $categories = $rawCategories;
                } elseif (is_numeric($rawCategories)) {
                    $categories = [$rawCategories];
                }

                $validCategories = ProductCategory::whereIn('id', $categories)->pluck('id')->toArray();

                if (empty($validCategories)) {
                    return $this->okResponse([], 'No valid product categories allocated');
                }

                $query->whereIn('product_category_id', $validCategories);
            }

            // Date filter
            if ($startDate && $endDate) {
                $query->whereBetween('created_at', [$startDate, $endDate]);
            }

            // Individual field filters
            if ($request->filled('product_category')) {
                $query->where('product_category', $request->product_category);
            }

            if ($request->filled('sub_category')) {
                $query->where('sub_category', $request->sub_category);
            }

            if ($request->filled('commission_type')) {
                $query->where('commission_type', $request->commission_type);
            }

            // Global search
            if (!empty($search)) {
                $query->where(function ($q) use ($search) {
                    $search = strtolower($search);
                    $q->whereRaw('LOWER(commission_type) LIKE ?', ["%$search%"])
                    ->orWhereHas('product', fn($p) =>
                        $p->whereRaw('LOWER(product_name) LIKE ?', ["%$search%"])
                    )
                    ->orWhereHas('productCategory', fn($c) =>
                        $c->whereRaw('LOWER(product_category) LIKE ?', ["%$search%"])
                    )
                    ->orWhereHas('productSubCategory', fn($s) =>
                        $s->whereRaw('LOWER(sub_category) LIKE ?', ["%$search%"])
                    );
                });
            }

            $query->orderBy('id', 'desc');

            // Define transform callback
            $transformData = function ($item) {
                return [
                    'id'                  => $item->id,
                    'product_name'        => optional($item->product)->product_name ?? '',
                    'txn_range_from'      => $item->txn_range_from,
                    'txn_range_to'        => $item->txn_range_to,
                    'commission_type'     => $item->commission_type,
                    'commission_value'    => $item->commission_value,
                    'created_at'          => $item->created_at,
                    'updated_at'          => $item->updated_at,
                    'product_category'    => optional($item->productCategory)->product_category ?? '',
                    'product_sub_category'=> optional($item->productSubCategory)->sub_category ?? '',
                ];
            };

            // Conditional paginate or get all
            if ($perPage) {
                $data = $query->paginate($perPage);
                $data->getCollection()->transform($transformData);
                return $this->paginatedResponse($data, 'Data Fetched Successfully');
            } else {
                $data = $query->get()->transform($transformData);
                return $this->okResponse(['data' => $data], 'Data Fetched Successfully');
            }

        } catch (Exception $e) {
            return response()->json([
                'status'  => false,
                'message' => 'An error occurred while fetching data.',
                'error'   => $e->getMessage()
            ], 500);
        }
    }



    public function show_by_id($id)
    {
        $commission = ProductCommission::find($id);

        if (!$commission) {
            return response()->json([
                'message' => 'Commission not found.',
                'data' => null
            ], 404);
        }

        return response()->json([
            'message' => 'Commission fetched successfully.',
            'data' => $commission
        ]);
    }

    // public function store(Request $request)
    // {
    //     $user = auth('admin')->user();
    //     if (!in_array($user->role, ['1', '2'])) {
    //         return response()->json(['error' => 'Access denied.'], 403);
    //     }

    //     $request->validate([
    //         'product_category_id' => 'required|exists:product_categories,id',
    //         'product_sub_category_id' => 'required|exists:product_sub_categories,id',
    //         'product_id' => 'required|exists:products,id',
    //         'txn_range_from' => 'required|numeric',
    //         'txn_range_to' => 'required|numeric|gte:txn_range_from',
    //         'commission_type' => 'required|in:Percentage,Fixed',
    //         'commission_value' => 'required|numeric|min:0'
    //     ]);

    //     $commission = ProductCommission::create($request->all());

    //     return response()->json([
    //         'message' => 'Commission added successfully.',
    //         'data' => $commission
    //     ], 201);
    // }

    // public function update(Request $request, $id)
    // {
    //     $user = auth('admin')->user();
    //     if (!in_array($user->role, ['1', '2'])) {
    //         return response()->json(['error' => 'Access denied.'], 403);
    //     }

    //     $commission = ProductCommission::find($id);
    //     if (!$commission) {
    //         return response()->json(['error' => 'Commission not found.'], 404);
    //     }

    //     $request->validate([
    //         'product_category_id' => 'sometimes|exists:product_categories,id',
    //         'product_sub_category_id' => 'sometimes|exists:product_sub_categories,id',
    //         'product_id' => 'required|exists:products,id',
    //         'txn_range_from' => 'sometimes|numeric',
    //         'txn_range_to' => 'sometimes|numeric|gte:txn_range_from',
    //         'commission_type' => 'sometimes|in:Percentage,Fixed',
    //         'commission_value' => 'sometimes|numeric|min:0'
    //     ]);

    //     $commission->update($request->all());

    //     return response()->json([
    //         'message' => 'Commission updated successfully.',
    //         'data' => $commission
    //     ]);
    // }

    public function store(Request $request)
    {
        try {
            $admin = auth('admin')->user();

            if (!in_array($admin->role, ['1', '2'])) {
                return $this->unauthorizedResponse('Access denied.');
            }

            $validated = $request->validate([
                'product_category_id'     => 'required|exists:product_categories,id',
                'product_sub_category_id' => 'required|exists:product_sub_categories,id',
                'product_id'              => 'required|exists:products,id',
                'txn_range_from'          => 'required|numeric',
                'txn_range_to'            => 'required|numeric|gte:txn_range_from',
                'commission_type'         => 'required|in:Percentage,Fixed',
                'commission_value'        => 'required|numeric|min:0',
            ]);

            // Check for overlapping range for the same product_id
            $overlapExists = ProductCommission::where('product_id', $request->product_id)
                ->where(function ($query) use ($request) {
                    $query->where('txn_range_from', '<=', $request->txn_range_to)
                        ->where('txn_range_to', '>=', $request->txn_range_from);
                })
                ->exists();

            if ($overlapExists) {
                return $this->validationErrorResponse('This transaction range overlaps with an existing commission entry.');
            }

            // Create the commission
            $commission = ProductCommission::create($validated);
$this->notifier->notifyUser([
                // 'user_id' => $request->user_id,
                'identifier' => 'Product_Commission',
                'message' => "A New Commission Slab added by admin",
                'details' => [
                    'assigned_by' => 'admin',
                ],
            ]);
            return $this->createdResponse($commission, 'Commission added successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong.', $e->getMessage());
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $admin = auth('admin')->user();
            if (!in_array($admin->role, ['1', '2'])) {
                return $this->unauthorizedResponse('Access denied.');
            }

            $commission = ProductCommission::find($id);
            if (!$commission) {
                return $this->notFoundResponse('Commission not found.');
            }

            $validated = $request->validate([
                'product_category_id'     => 'sometimes|exists:product_categories,id',
                'product_sub_category_id' => 'sometimes|exists:product_sub_categories,id',
                'product_id'              => 'sometimes|exists:products,id',
                'txn_range_from'          => 'required_with:product_id|numeric',
                'txn_range_to'            => 'required_with:product_id|numeric|gte:txn_range_from',
                'commission_type'         => 'sometimes|in:Percentage,Fixed',
                'commission_value'        => 'sometimes|numeric|min:0',
            ]);

            // Only check for overlap if product_id or transaction range is present
            if ($request->hasAny(['product_id', 'txn_range_from', 'txn_range_to'])) {
                $productId = $request->product_id ?? $commission->product_id;
                $txnFrom   = $request->txn_range_from ?? $commission->txn_range_from;
                $txnTo     = $request->txn_range_to ?? $commission->txn_range_to;

                $overlapExists = ProductCommission::where('product_id', $productId)
                    ->where('id', '!=', $commission->id)
                    ->where(function ($query) use ($txnFrom, $txnTo) {
                        $query->where('txn_range_from', '<=', $txnTo)
                            ->where('txn_range_to', '>=', $txnFrom);
                    })
                    ->exists();

                if ($overlapExists) {
                    return $this->validationErrorResponse('This transaction range overlaps with an existing commission entry.');
                }
            }

            // Perform update
            $commission->update($validated);
 $this->notifier->notifyUser([
                // 'user_id' => $request->user_id,
                'identifier' => 'Commission',
                'message' => "A New Commission Slab added by admin",
                'details' => [
                    'assigned_by' => 'admin',
                ],
            ]);
            return $this->okResponse($commission, 'Commission updated successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong.', $e->getMessage());
        }
    }

    public function destroy(Request $request, $id)
    {
        try {
            $admin = auth('admin')->user();
            if ($admin->role !== '1') {
                return $this->unauthorizedResponse('Only Admin can delete commissions.');
            }

            $commission = ProductCommission::find($id);
            if (!$commission) {
                return $this->notFoundResponse('Commission not found.');
            }

            $commission->delete();

            return $this->okResponse('Commission deleted successfully.');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong while deleting the commission.', $e->getMessage());
        }
    }
}
