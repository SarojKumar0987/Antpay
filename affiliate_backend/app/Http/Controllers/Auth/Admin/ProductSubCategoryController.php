<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Helpers\ProductValidation;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ProductCategory;
use App\Models\ProductSubCategory;
use App\Models\User;
use App\Models\Product;
use App\Models\Leads;
use App\Models\ProductCommission;
use App\Models\ProductLead;
use App\Models\UserProductUrl;
use App\Notifications\AdminNotification;
use Illuminate\Support\Facades\Storage;
use App\Services\NotificationService;
class ProductSubCategoryController extends Controller
{

       protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }
    public function store(Request $request)
    {
        $user = auth('admin')->user();

        // Role check
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json(['error' => 'Only Admin and Support Executive can create sub-categories.'], 403);
        }

        $validationdata = ProductValidation::validateSubCategory($request);
        if ($validationdata !== true) {
            return response()->json([
                'error' => $validationdata
            ], 422);
        }

        $category = ProductCategory::find($request->product_category_id);

        if (!$category) {
            return response()->json(['error' => 'Parent category not found.'], 404);
        }

        $SubCategory = [
            'product_category_id'   => $category->id,
            'parent_category_name'  => $category->product_category,
            'parent_category_code'  => $category->product_category_code,
            'sub_category'          => $request->sub_category,
            'sub_category_code'     => $request->sub_category_code,
            'credit_score_required' => $request->credit_score_required,
            'has_child_product'     => $request->has_child_product,
            'status'                => $request->status,
            'lead_fields' => $request->lead_fields,
        ];

        // if ($request->has('lead_fields') && is_array($request->lead_fields)) {
        //     $SubCategory['lead_fields'] = json_encode($request->lead_fields);
        // }

        if ($request->hasFile('logo')) {
            $logo = $request->file('logo');
            $folder = 'Product/category/subcategory/' . $request->sub_category_code;
            $filename = time() . '_' . $logo->getClientOriginalName();
            $logo->storeAs($folder, $filename, 'public');
            $SubCategory['logo'] = $folder . '/' .  $filename;
        }

        $createdSubCategory = ProductSubCategory::create($SubCategory);

        // Notification (assuming user to notify exists)
        $this->notifier->notifyUser([
                // 'user_id' => $request->user_id,
                'identifier' => 'Service_Allocation',
                'message' => "A New Sub Category :{$request->sub_category} is added by Admin ",
                'details' => [
                    'assigned_by' => $user,
                ],
            ]);

        return response()->json([
            'message' => 'Product sub-category created successfully',
            'data'    => $createdSubCategory
        ], 201);
    }

    public function SubCategory_list(Request $request)
    {
        $perPage = $request->input('per_page', null);
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $search = strtolower($request->input('search'));

        $query = ProductSubCategory::query();
        $hasFilter = false;

        // Date filter
        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [$startDate, $endDate]);
            $hasFilter = true;
        }

        // Field-specific filters
        if ($request->filled('sub_category')) {
            $query->where('sub_category', 'like', '%' . $request->sub_category . '%');
            $hasFilter = true;
        }

        if ($request->filled('product_category')) {
            $query->where('parent_category_name', 'like', '%' . $request->product_category . '%');
            $hasFilter = true;
        }

        if ($request->filled('credit_score_required')) {
            $query->where('credit_score_required', $request->credit_score_required);
            $hasFilter = true;
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
            $hasFilter = true;
        }

        // 🔍 Global Search
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->whereRaw('LOWER(sub_category) LIKE ?', ["%{$search}%"])
                    ->orWhereRaw('LOWER(sub_category_code) LIKE ?', ["%{$search}%"])
                    ->orWhereRaw('LOWER(parent_category_name) LIKE ?', ["%{$search}%"])
                    ->orWhereRaw('LOWER(parent_category_code) LIKE ?', ["%{$search}%"])
                    ->orWhereRaw('LOWER(credit_score_required) LIKE ?', ["%{$search}%"]);

                // Handle status enum text search
                if (in_array($search, ['active', 'inactive'])) {
                    $statusMap = ['active' => 1, 'inactive' => 2];
                    $q->orWhere('status', $statusMap[$search]);
                }
            });

            $hasFilter = true;
        }

        $query->orderBy('id', 'desc');

        if ($hasFilter || $perPage) {
            $result = $query->paginate($perPage ?? 10);
        } else {
            $result = $query->get();
        }

        return response()->json([
            'message' => 'Product subcategories fetched successfully.',
            'data' => $result
        ], 200);
    }



    public function show_by_id($id)
    {
        $user = auth('admin')->user();

        // Optional: Allow only admin/support executive to view details
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json([
                'error' => 'Access denied. Only Admin and Support Executive can view categories.'
            ], 403);
        }

        $subcategory = ProductSubCategory::find($id);

        if (!$subcategory) {
            return response()->json([
                'message' => 'Product sub-category not found.',
                'data' => null
            ], 404);
        }

        return response()->json([
            'message' => 'Product sub-category fetched successfully.',
            'data' => $subcategory
        ], 200);
    }

    public function SubCategory_activeList()
    {
        $activeCategories = ProductSubCategory::where('status', 'active')->get();

        return response()->json([
            'message' => 'Active product categories fetched successfully.',
            'data' => $activeCategories
        ], 200);
    }
    public function SubCategory_inactiveList()
    {
        $inactiveCategories = ProductSubCategory::where('status', 'inactive')->get();

        return response()->json([
            'message' => 'Active product categories fetched successfully.',
            'data' => $inactiveCategories
        ], 200);
    }
    public function updateSubCategory(Request $request, $id)
    {
        $user = auth('admin')->user();
        // Role check
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json(['error' => 'Only Admin and Support Executive can update sub-categories.'], 403);
        }

        $validationdata = ProductValidation::validateSubCategoryUpdate($request, $id);
        if ($validationdata !== true) {
            return response()->json([
                'error' => $validationdata
            ], 422);
        }

        $subCategory = ProductSubCategory::find($id);

        if (!$subCategory) {
            return response()->json(['error' => 'Sub-category not found.'], 404);
        }

        $category = ProductCategory::find($request->product_category_id);

        if (!$category) {
            return response()->json(['error' => 'Parent category not found.'], 404);
        }
        if ($request->hasFile('logo')) {
            if ($subCategory->logo && Storage::disk('public')->exists($subCategory->logo)) {
                Storage::disk('public')->delete($subCategory->logo);
            }

            $logo = $request->file('logo');

            $folder = 'Product/category/subcategory/' . $subCategory->sub_category_code;
            $filename = time() . '_' . $logo->getClientOriginalName();
            $logo->storeAs($folder, $filename, 'public');
            $subCategory->logo = $folder . '/' . $filename;
        }

        $subCategory->update([
            'product_category_id'   => $category->id,
            'parent_category_name' => $category->product_category,
            'parent_category_code' => $category->product_category_code,
            'sub_category'         => $request->sub_category,
            'sub_category_code'    => $request->sub_category_code,
            'credit_score_required' => $request->credit_score_required,
            'has_child_product'    => $request->has_child_product,
            'status'               => $request->status,
            'logo'                 => $subCategory->logo,
            'lead_fields' => $request->lead_fields,

        ]);
          $this->notifier->notifyUser([
                // 'user_id' => $request->user_id,
                'identifier' => 'Service_Allocation',
                'message' => "A New Sub Category :{$request->sub_category} is added by Admin",
                'details' => [
                    'assigned_by' => $user,
                ],
            ]);

        return response()->json([
            'message' => 'Product sub-category updated successfully',
            'data'    => $subCategory
        ]);
    }
    public function deleteSubCategory($id)
    {
        $user = auth('admin')->user();

        // Only Admin (role = 1) can delete
        if ($user->role != '1') {
            return response()->json([
                'error' => 'Only Admin is allowed to delete sub-categories.'
            ], 403);
        }

        // Check if sub-category exists
        $subCategory = ProductSubCategory::find($id);
        if (!$subCategory) {
            return response()->json(['error' => 'Sub Category not found'], 404);
        }

        // Check each dependency and return specific error message
        if (Leads::where('id', $id)->exists()) {
            return response()->json([
                'error' => 'Delete product sub-category-linked data from Leads first.'
            ], 400);
        }

        if (Product::where('id', $id)->exists()) {
            return response()->json([
                'error' => 'Delete product sub-category-linked data from Products first.'
            ], 400);
        }

        if (ProductCommission::where('id', $id)->exists()) {
            return response()->json([
                'error' => 'Delete product sub-category-linked data from Product Commissions first.'
            ], 400);
        }

        if (UserProductUrl::where('id', $id)->exists()) {
            return response()->json([
                'error' => 'Delete product sub-category-linked data from Product URLs first.'
            ], 400);
        }

        // Safe to delete
        $subCategory->delete();

        return response()->json(['message' => 'Product Sub Category deleted successfully'], 200);
    }
}
