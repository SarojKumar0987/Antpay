<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Notifications\AdminNotification;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use App\Models\Product;
use App\Models\LeadAdditional;
use App\Models\ProductCommission;
use App\Models\ProductLead;
use App\Models\UsersAuthorisationCredential;
use App\Models\UserProductUrl;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

use App\Services\NotificationService;
use Illuminate\Support\Facades\Auth;
class ProductController extends Controller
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
            return response()->json(['error' => 'Only Admin and Support Executive can add products.'], 403);
        }

        if ($request->has('custom_fields') && is_string($request->custom_fields)) {
            $decoded = json_decode($request->custom_fields, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['custom_fields' => $decoded]);
            } else {
                return response()->json(['error' => 'Invalid JSON in custom_fields'], 422);
            }
        }


        $validatedData = $request->validate([
            'product_category_id' => 'required|exists:product_categories,id',
            'product_sub_category_id' => 'required|exists:product_sub_categories,id',
            'category_code' => 'required|string|max:50',
            'application_format' => 'required|in:url,form',
            'product_name' => 'required|string|max:255',
            'product_logo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'status' => 'required|in:active,inactive',
            'custom_fields' => 'nullable|array'
        ]);

        if ($request->hasFile('product_logo')) {
            $logoFile = $request->file('product_logo');
            $folder = 'product_logo/' . $user->id;
            $filename = time() . '_' . $logoFile->getClientOriginalName();
            $path = $logoFile->storeAs($folder, $filename, 'public');
            $validatedData['product_logo'] = $path;
        }

        // $shortUrl = null;

        // if ($request->filled('actual_url')) {
        //     do {
        //         $shortUrl = Str::random(10);
        //     } while (Product::where('short_url', $shortUrl)->exists());

        //     $validatedData['short_url'] = $shortUrl;
        // }

        if (isset($validatedData['custom_fields'])) {
            $validatedData['custom_fields'] = json_encode($validatedData['custom_fields']);
        }

        $product = Product::create($validatedData);
       $this->notifier->notifyUser([
                    'identifier' => 'Service',
                    'message' => "A New product {$request->product_name} is added by Admin",
                    'details' => ['user_id' => $user->id],
                ]);

        return response()->json([
            'message' => 'Product created successfully.',
            'data' => $product
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $user = auth('admin')->user();

        // Role check
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json(['error' => 'Only Admin and Support Executive can update products.'], 403);
        }

        if ($request->has('custom_fields') && is_string($request->custom_fields)) {
            $decoded = json_decode($request->custom_fields, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $request->merge(['custom_fields' => $decoded]);
            } else {
                return response()->json(['error' => 'Invalid JSON in custom_fields'], 422);
            }
        }

        $validatedData = $request->validate([
            'product_category_id' => 'required|exists:product_categories,id',
            'product_sub_category_id' => 'required|exists:product_sub_categories,id',
            'category_code' => 'required|string|max:50',
            'application_format' => 'required|in:url,form',
            'product_name' => 'required|string|max:255',
            'product_logo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'status' => 'required|in:active,inactive',
            'custom_fields' => 'nullable|array'

        ]);

        $product = Product::find($id);

        if (!$product) {
            return response()->json(['error' => 'Product not found.'], 404);
        }

        if ($request->hasFile('product_logo')) {
            if ($user->profile_logo && Storage::disk('public')->exists($user->profile_logo)) {
                Storage::disk('public')->delete($user->profile_logo);
            }
            $logoFile = $request->file('product_logo');
            $folder = 'product_logo/' . $user->id;
            $filename = time() . '_' . $logoFile->getClientOriginalName();
            $path = $logoFile->storeAs($folder, $filename, 'public');
            $validatedData['product_logo'] = $path;
        } else {
            unset($validatedData['product_logo']);
        }


        if (isset($validatedData['custom_fields'])) {
            $validatedData['custom_fields'] = json_encode($validatedData['custom_fields']);
        }

        // If actual_url is updated, regenerate short_url
        // $shortUrl = $product->short_url;
        // if ($request->filled('actual_url') && $request->actual_url !== $product->actual_url) {
        //     do {
        //         $shortUrl = Str::random(10);
        //     } while (Product::where('short_url', $shortUrl)->where('id', '!=', $id)->exists());
        // }

        $product->update($validatedData);
  $this->notifier->notifyUser([
                    'identifier' => 'Service',
                    'message' => "A New product {$request->product_name} is added by Admin",
                    'details' => ['user_id' => $user->id],
                ]);
        return response()->json([
            'message' => 'Product updated successfully.',
            'data' => $product
        ], 200);
    }
    public function delete($id)
    {
        $admin = auth('admin')->user();

    // Allow only main Admin (role = 1)
    if ($admin->role != '1') {
        return response()->json(['error' => 'Only Admin can delete products.'], 403);
    }


    $product = Product::find($id);
    if (!$product) {
        return response()->json(['error' => 'Product not found.'], 404);
    }

    // Check related tables and return short error message
    if (LeadAdditional::where('product_id', $id)->exists()) {
        return response()->json(['error' => 'Delete product-linked data from Lead Additional'], 400);
    }

    if (ProductCommission::where('product_id', $id)->exists()) {
        return response()->json(['error' => 'Delete product-linked data from Product Commissions'], 400);
    }

    if (ProductCommission::where('product_id', $id)->exists()) {
        return response()->json(['error' => 'Delete product-linked data from Product Leads'], 400);
    }

    if (UsersAuthorisationCredential::where('product_id', $id)->exists()) {
        return response()->json(['error' => 'Delete product-linked data from Users Authorisation Credentials'], 400);
    }

    if (UserProductUrl::where('product_id', $id)->exists()) {
        return response()->json(['error' => 'Delete product-linked data from User Product URLs'], 400);
    }

    // Delete product
    $product->delete();


        return response()->json([
            'message' => 'Product deleted successfully.'
        ], 200);
    }
    public function updateStatus(Request $request, $id)
    {
        $user = auth('admin')->user();

        // Only Admin and Support Executive can update status
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json(['error' => 'Only Admin and Support Executive can update status.'], 403);
        }

        $request->validate([
            'status' => 'required|in:active,inactive',
        ]);

        $product = Product::find($id);

        if (!$product) {
            return response()->json(['error' => 'Product not found.'], 404);
        }

        $product->status = $request->status;
        $product->save();

        return response()->json([
            'message' => 'Product status updated successfully.',
            'data' => $product
        ]);
    }
    public function productList(Request $request)
    {
        $perPage = $request->input('per_page', null);
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $search = $request->input('search');

        $query = Product::with([
            'category:id,product_category,product_category_code',
            'subCategory:id,sub_category,sub_category_code'
        ]);

        // Optional Filters
        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [$startDate, $endDate]);
        }

        if ($request->filled('product_name')) {
            $query->where('product_name', 'like', '%' . $request->product_name . '%');
        }

        if ($request->filled('product_code')) {
            $query->where('product_code', 'like', '%' . $request->product_code . '%');
        }

        if ($request->filled('status') && in_array($request->status, ['active', 'inactive'])) {
            $query->where('status', $request->status === 'active' ? 1 : 2);
        }

        if ($request->filled('application_format') && in_array($request->application_format, ['url', 'form'])) {
            $query->where('application_format', $request->application_format);
        }

        // ✅ Global Search
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->whereRaw('LOWER(product_name) LIKE ?', ['%' . strtolower($search) . '%'])
                    ->orWhereRaw('LOWER(application_format) LIKE ?', ['%' . strtolower($search) . '%']);

                // Check status as enum text
                if (in_array(strtolower($search), ['active', 'inactive'])) {
                    $q->orWhere('status', strtolower($search) === 'active' ? 1 : 2);
                }

                // Related Sub Category
                $q->orWhereHas('subCategory', function ($subQuery) use ($search) {
                    $subQuery->whereRaw('LOWER(sub_category) LIKE ?', ['%' . strtolower($search) . '%'])
                        ->orWhereRaw('LOWER(sub_category_code) LIKE ?', ['%' . strtolower($search) . '%']);
                });

                // Related Product Category
                $q->orWhereHas('category', function ($catQuery) use ($search) {
                    $catQuery->whereRaw('LOWER(product_category) LIKE ?', ['%' . strtolower($search) . '%'])
                        ->orWhereRaw('LOWER(product_category_code) LIKE ?', ['%' . strtolower($search) . '%']);
                });
            });
        }

        $query->orderBy('id', 'desc');
        $products = $perPage ? $query->paginate($perPage) : $query->get();

        return response()->json([
            'message' => 'Product list fetched successfully.',
            'data' => $products
        ], 200);
    }

    public function show_by_id($id)
    {
        $user = auth('admin')->user();

        // Optional: Role-based access (Admin + Support Executive)
        if (!in_array($user->role, ['1', '2'])) {
            return response()->json(['error' => 'Access denied.'], 403);
        }

        $product = Product::with([
            'category:id,product_category,product_category_code',
            'subCategory:id,sub_category,sub_category_code'
        ])->find($id);

        if (!$product) {
            return response()->json([
                'message' => 'Product not found.',
                'data' => null
            ], 404);
        }

        return response()->json([
            'message' => 'Product fetched successfully.',
            'data' => $product
        ], 200);
    }
}
