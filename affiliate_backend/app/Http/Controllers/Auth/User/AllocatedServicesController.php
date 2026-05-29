<?php

namespace App\Http\Controllers\Auth\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Admin;
use App\Models\Product;
use App\Models\UserProductUrl;
use App\Models\UserProductCategoryAllocation;
use Exception;
use App\Traits\ApiResponse;

class AllocatedServicesController extends Controller
{
    use ApiResponse;
    public function getApplicationFormatsByUser(Request $request)
    {
        try {
            $user = auth('user')->user();
            if (!$user) {
                return $this->unauthorizedResponse('Unauthorized access. Please login again.');
            }

            $userId = $user->id;

            if (!$userId) {
                return response()->json([
                    'message' => 'user_id is required'
                ], 400);
            }

            $allocatedCategoryStrings = DB::table('user_product_category_allocations')
                ->where('user_id', $userId)
                ->pluck('allocated_product_categories')
                ->toArray();

            if (empty($allocatedCategoryStrings)) {
                return $this->notFoundResponse('No allocated product categories found for this user.');
            }

            $allocatedCategories = [];
            foreach ($allocatedCategoryStrings as $jsonString) {
                $decoded = json_decode($jsonString, true);
                if (is_array($decoded)) {
                    $allocatedCategories = array_merge($allocatedCategories, $decoded);
                }
            }

            $allocatedCategories = array_values(array_unique($allocatedCategories));
            if (empty($allocatedCategories)) {
                return response()->json([
                    'message' => 'No valid allocated categories found for this user.'
                ], 404);
            }

            $query = DB::table('products')
                ->join('product_categories', 'products.product_category_id', '=', 'product_categories.id')
                ->leftJoin('product_sub_categories', 'products.product_sub_category_id', '=', 'product_sub_categories.id')
                ->whereIn('products.product_category_id', $allocatedCategories)
                ->select(
                    'products.id as product_id',
                    'products.product_name',
                    'products.product_category_id',
                    'products.product_sub_category_id',
                    'products.application_format',
                    'product_categories.product_category as product_category_name',
                    'product_sub_categories.sub_category as sub_category_name'
                );

            if ($request->filled('product_category')) {
                $query->where('product_categories.product_category', 'like', '%' . $request->product_category . '%');
            }

            if ($request->filled('product_sub_category')) {
                $query->where('product_sub_categories.sub_category', 'like', '%' . $request->product_sub_category . '%');
            }

            if ($request->filled('application_format')) {
                $query->where('products.application_format', $request->application_format);
            }

            $rawProducts = $query->get();

            $products = $rawProducts->map(function ($product) use ($userId) {
                $serviceAllocation = 'not allocated';

                if ($product->application_format === 'form') {
                    $serviceAllocation = 'allocated';
                } elseif ($product->application_format === 'url') {
                    $urlEntry = DB::table('user_product_urls')
                        ->where('user_id', $userId)
                        ->where('product_id', $product->product_id)
                        ->whereNotNull('portal_url')
                        ->where('portal_url', '!=', '')
                        ->first();

                    if ($urlEntry) {
                        $serviceAllocation = 'allocated';
                    }
                }

                return (object) [
                    'product_id' => $product->product_id,
                    'product_name' => $product->product_name,
                    'product_category_id' => $product->product_category_id,
                    'product_category' => $product->product_category_name,
                    'product_sub_category_id' => $product->product_sub_category_id,
                    'sub_category' => $product->sub_category_name,
                    'application_format' => $product->application_format,
                    'service_allocation' => $serviceAllocation,
                ];
            });

            if ($request->filled('service_allocation')) {
                $products = $products->filter(function ($item) use ($request) {
                    return strtolower($item->service_allocation) === strtolower($request->service_allocation);
                });
            }

            if ($request->filled('search')) {
                $search = strtolower($request->search);
                $products = $products->filter(function ($product) use ($search) {
                    return stripos($product->product_name, $search) !== false ||
                        stripos($product->product_category, $search) !== false ||
                        stripos($product->sub_category, $search) !== false ||
                        stripos($product->application_format, $search) !== false ||
                        stripos($product->service_allocation, $search) !== false;
                });
            }

            $products = $products->values();

            $perPage = (int) $request->input('per_page', 10);
            $currentPage = (int) $request->input('page', 1);
            $total = $products->count();
            $offset = ($currentPage - 1) * $perPage;
            $paginatedItems = $products->slice($offset, $perPage)->values();

            return response()->json([
                'user_id' => $userId,
                'allocated_categories' => $allocatedCategories,
                'products' => $paginatedItems,
                'total' => $total,
                'current_page' => $currentPage,
                'per_page' => $perPage,
                'last_page' => ceil($total / $perPage),
            ]);
        } catch (Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch products.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function AllocatedUsers(Request $request)
    {
        try {
            $admin = auth('admin')->user();
            if (!$admin) {
                return $this->unauthorizedResponse('Unauthorized access. Admin login required.');
            }

            $perPage = $request->input('per_page');
            $search = strtolower(trim($request->input('search')));
            $buddyTypeFilter = $request->input('buddy_type');

            // Validate buddy_type input
            $usersQuery = User::select('id', 'full_name', 'phone', 'buddy_type');

            if ($buddyTypeFilter !== null && in_array((int)$buddyTypeFilter, [1, 2], true)) {
                $usersQuery->where('buddy_type', (int)$buddyTypeFilter);
            } else {
                $usersQuery->whereIn('buddy_type', [1, 2]);
            }

            // Precise search
            if (!empty($search)) {
                if ($search === 'buddy') {
                    $usersQuery->where('buddy_type', 1);
                } elseif ($search === 'bizbuddy') {
                    $usersQuery->where('buddy_type', 2);
                } else {
                    $usersQuery->where(function ($query) use ($search) {
                        $query->whereRaw('LOWER(full_name) LIKE ?', ["%{$search}%"])
                            ->orWhereRaw('LOWER(phone) LIKE ?', ["%{$search}%"]);
                    });
                }
            }


            // Related data
            $allProducts = Product::select('id', 'product_category_id', 'application_format')->get();
            $portalUrlCounts = UserProductUrl::whereNotNull('portal_url')
                ->groupBy('user_id')
                ->selectRaw('user_id, COUNT(*) as url_count')
                ->pluck('url_count', 'user_id');
            $admins = Admin::select('id', 'full_name', 'role')->get()->keyBy('id');

            // Transformation
            $transformUser = function ($user) use ($allProducts, $portalUrlCounts, $admins) {
                $allocation = UserProductCategoryAllocation::where('user_id', $user->id)->first();
                $categories = [];
                $assignedByString = null;

                if ($allocation) {
                    $allocated = $allocation->allocated_product_categories;
                    $categories = is_array($allocated)
                        ? array_map('intval', $allocated)
                        : array_map('intval', array_map('trim', explode(',', $allocated)));

                    if ($assignedAdmin = $admins->get($allocation->assigned_by)) {
                        $roleName = match ((int) $assignedAdmin->role) {
                            1 => 'Admin',
                            2 => 'Support Executive',
                            3 => 'Accounts',
                            default => 'Unknown',
                        };
                        $assignedByString = "{$assignedAdmin->full_name} ($roleName)";
                    }
                }

                $formCount = $allProducts
                    ->whereIn('product_category_id', $categories)
                    ->where('application_format', 'form')
                    ->count();

                $portalUrlCount = $portalUrlCounts->get($user->id, 0);
                $totalProducts = $formCount + $portalUrlCount;

                return [
                    'user_id' => $user->id,
                    'user name' => $user->full_name,
                    'user phone' => $user->phone,
                    'buddy_type' => match ((int) $user->buddy_type) {
                        1 => 'Buddy',
                        2 => 'Bizbuddy',
                        default => 'Unknown',
                    },
                    'no of categorie allocated' => count($categories),
                    'no of products allocated' => $totalProducts,
                    'assigned_by' => $assignedByString,
                ];
            };

            // Output
            if ($perPage) {
                $data = $usersQuery->paginate($perPage);
                $data->setCollection($data->getCollection()->map($transformUser));
                return $this->okResponse($data, 'Users retrieved successfully with pagination');
            } else {
                $data = $usersQuery->get()->map($transformUser)->values();
                return $this->okResponse($data, 'All users retrieved successfully without pagination');
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong while fetching allocated users.', $e->getMessage());
        }
    }
}
