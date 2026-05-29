<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Helpers\ProductValidation;
use App\Http\Controllers\Controller;
use App\Notifications\AdminNotification;
use Illuminate\Http\Request;
use App\Models\ProductCategory;
use App\Models\ProductSubCategory;
use App\Models\User;
use App\Models\Leads;
use App\Models\Product;
use App\Models\ProductCommission;
use App\Models\ProductLead;
use App\Models\UserProductUrl;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\JsonResponse;

use App\Services\NotificationService;
use Illuminate\Support\Facades\Auth;

class ProductCategoryController extends Controller
{
      protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }

    public function store(Request $request)
    {
        $user = auth('admin')->user();

        if (!in_array($user->role, ['1', '2'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin and Support Executive can add categories.'
            ], 403);
        }

        $validationdata = ProductValidation::validateProduct($request);
        if ($validationdata !== true) {
            return response()->json([
                'error' => $validationdata
            ], 422);
        }

        $category = ProductCategory::create($request->all());
         $this->notifier->notifyUser([
                    'user_id'   => null,
                    'identifier' => 'Service',
                    'message' => "A New product categry {$request->product_category} is added by admin",
                    'details' => ['user' => $user->id],
                ]);


        return response()->json([
            'message' => 'Product category created successfully.',
            'data' => $category
        ], 201);
    }
    public function update(Request $request, $id)
    {
        $user = auth('admin')->user();

        // Role check
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin and Support Executive can update categories.'
            ], 403);
        }
        $category = ProductCategory::find($id);
        if (!$category) {
            return response()->json([
                'error' => 'Product category not found.'
            ], 404);
        }

        // Validation
        $validationdata = ProductValidation::validateProductUpdate($request, $id);
        if ($validationdata !== true) {
            return response()->json([
                'error' => $validationdata
            ], 422);
        }

        // Update
        $category->update($request->all());
   $this->notifier->notifyUser([
                    'identifier' => 'Service',
                    'message' => "A New product categry {$request->product_category} is added by admin",
                    'details' => ['user_id' => $user->id],
                ]);
        return response()->json([
            'message' => 'Product category updated successfully.',
            'data' => $category
        ], 200);
    }

    public function show_List(Request $request)
    {
        $perPage = $request->input('per_page', null);
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $search = strtolower($request->input('search'));

        $query = ProductCategory::query();
        $hasFilter = false;

        // Date filter
        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [$startDate, $endDate]);
            $hasFilter = true;
        }

        // Specific filters
        if ($request->filled('product_category')) {
            $query->where('product_category', 'like', '%' . $request->product_category . '%');
            $hasFilter = true;
        }

        if ($request->filled('product_category_code')) {
            $query->where('product_category_code', 'like', '%' . $request->product_category_code . '%');
            $hasFilter = true;
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
            $hasFilter = true;
        }

        // Global search with enum status mapping
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('product_category', 'like', "%{$search}%")
                    ->orWhere('product_category_code', 'like', "%{$search}%");

                // Status mapping logic for search
                if (in_array($search, ['active', 'inactive'])) {
                    $statusMap = ['active' => 1, 'inactive' => 2];
                    $q->orWhere('status', $statusMap[$search]);
                }
            });

            $hasFilter = true;
        }

        $query->orderBy('id', 'desc');
        $result = $hasFilter || $perPage ? $query->paginate($perPage ?? 10) : $query->get();

        return response()->json([
            'message' => 'Product categories fetched successfully.',
            'data' => $result
        ], 200);
    }


    public function show_by_id($id)
    {
        $user = auth('admin')->user();

        // Restrict access to Admin and Support Executive
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin and Support Executive can view the category.'
            ], 403);
        }

        // Optional: Add a where condition like 'status'
        $query = ProductCategory::where('id', $id);

        $category = $query->first();

        if (!$category) {
            return response()->json([
                'error' => 'Category not found or does not meet the condition.'
            ], 404);
        }

        return response()->json([
            'message' => 'Category fetched successfully.',
            'data' => $category
        ], 200);
    }

    public function activeList()
    {

        $user = auth('admin')->user();
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin and Support Executive can view categories.'
            ], 403);
        }

        $activeCategories = ProductCategory::where('status', '1')->get();

        return response()->json([
            'message' => 'Active product categories fetched successfully.',
            'data' => $activeCategories
        ], 200);
    }

    public function inactiveList()
    {

        $user = auth('admin')->user();
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin and Support Executive can view categories.'
            ], 403);
        }

        $inactiveCategories = ProductCategory::where('status', '0')->get();

        return response()->json([
            'message' => 'Active product categories fetched successfully.',
            'data' => $inactiveCategories
        ], 200);
    }


    public function destroy($id): JsonResponse
    {
        $user = auth('admin')->user();

        // Only Admin (role = 1) can delete
        if ($user->role != '1') {
            return response()->json([
                'error' => 'Only Admin is allowed to delete sub-categories.'
            ], 403);
        }

        // Check if product category exists
        $category = ProductCategory::find($id);
        if (!$category) {
            return response()->json(['error' => 'Product category not found.'], 404);
        }

        // Check each dependent table individually for specific messages
        if (Leads::where('product_category_id', $id)->exists()) {
            return response()->json(['error' => 'Delete product category-linked data from Leads first.'], 400);
        }

        if (Product::where('product_category_id', $id)->exists()) {
            return response()->json(['error' => 'Delete product category-linked data from Products first.'], 400);
        }

        if (ProductCommission::where('product_category_id', $id)->exists()) {
            return response()->json(['error' => 'Delete product category-linked data from Product Commissions first.'], 400);
        }

        if (ProductSubCategory::where('product_category_id', $id)->exists()) {
            return response()->json(['error' => 'Delete product category-linked data from Product Sub-Categories first.'], 400);
        }

        if (UserProductUrl::where('product_category_id', $id)->exists()) {
            return response()->json(['error' => 'Delete product category-linked data from Product URLs first.'], 400);
        }

        // Safe to delete
        $category->delete();

        return response()->json([
            'message' => 'Product category deleted successfully.'
        ], 200);
    }
}
