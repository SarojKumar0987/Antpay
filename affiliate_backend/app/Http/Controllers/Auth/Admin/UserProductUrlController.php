<?php

namespace App\Http\Controllers\Auth\Admin;

use App\Http\Controllers\Controller;
use App\Models\UserProductUrl;
use Illuminate\Http\Request;
use App\Notifications\CategoryAllocatedNotification;

use App\Traits\ApiResponse;
use Illuminate\Support\Facades\Log;
use Exception;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use App\Services\NotificationService;

class UserProductUrlController extends Controller
{
    use ApiResponse;
     protected $notifier;

    public function __construct(NotificationService $notifier)
    {
        $this->notifier = $notifier;
    }
    public function store(Request $request)
    {
        $admin = auth('admin')->user();

        if (!in_array($admin->role, [1, 2])) {
            return $this->forbiddenResponse('Unauthorized: Only Admins with role 1 or 2 can perform this action');
        }

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'products' => 'required|array|min:1',
            'products.*.product_category' => 'required|exists:product_categories,id',
            'products.*.sub_category' => 'required|exists:product_sub_categories,id',
            'products.*.product' => 'required|exists:products,id',
            'products.*.portal_url' => 'nullable|string',
            'products.*.portal_username' => 'nullable|string',
            'products.*.portal_password' => 'nullable|string',
        ]);

        try {
            $userId = $validated['user_id'];
            $products = $validated['products'];
            $results = [];

            DB::transaction(function () use ($userId, $products, &$results) {
                foreach ($products as $productData) {
                    $record = UserProductUrl::updateOrCreate(
                        [
                            'user_id' => $userId,
                            'product_id' => $productData['product'],
                        ],
                        [
                            'product_category_id' => $productData['product_category'],
                            'product_sub_category_id' => $productData['sub_category'],
                            'portal_url' => $productData['portal_url'] ?? null,
                            'portal_username' => $productData['portal_username'] ?? null,
                            'portal_password' => $productData['portal_password'] ?? null,
                        ]
                    );

                    if ($record->wasRecentlyCreated) {
                        $results[] = [
                            'id' => $record->id,
                            'user_id' => $record->user_id,
                            'product_id' => $record->product_id,
                            'product_category_id' => $record->product_category_id,
                            'product_sub_category_id' => $record->product_sub_category_id,
                            'portal_url' => $record->portal_url,
                            'portal_username' => $record->portal_username,
                            'portal_password' => $record->portal_password,
                            'status' => 'created',
                        ];
                    } else {
                        $results[] = [
                            'id' => $record->id,
                            'status' => 'updated',
                        ];
                    }
                }
            });
              $this->notifier->notifyUser([
                'user_id' => $request->user_id,
                'identifier' => 'Service_Allocation',
                'message' => "A New Product is Assigned to you",
                'details' => [
                    'assigned_by' => $admin,
                ],
            ]);
            return $this->createdResponse($results, 'Products saved or updated successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Something went wrong: ' . $e->getMessage());
        }
    }


    public function getByUser(Request $request)
    {
        try {
            $user = auth('user')->user();

            if (!$user) {
                return $this->unauthorizedResponse('User authentication required.');
            }

            // Fetch user products
            $data = UserProductUrl::where('user_id', $user->id)->get();

            if ($data->isEmpty()) {
                return $this->notFoundResponse('No records found for this user.');
            }

            // Return success response
            return $this->okResponse(
                $data,
                'Data fetched successfully.'
            );
        } catch (Exception $e) {
            return $this->serverErrorResponse('An unexpected error occurred. Please try again later.');
        }
    }
    public function index(Request $request)
    {
        try {
            $admin = auth('admin')->user();

            // Only allow admins with role 1 or 2
            if (!in_array($admin->role, [1, 2])) {
                return $this->forbiddenResponse('Unauthorized: Only Admins with role 1 or 2 can perform this action');
            }

            $perPage = $request->input('per_page');
            $startDate = $request->input('start_date');
            $endDate = $request->input('end_date');

            $query = UserProductUrl::with([
                'user',
                'category',
                'subCategory',
                'product'
            ]);

            if ($startDate && $endDate) {
                $query->whereBetween('created_at', [$startDate, $endDate]);
            }

            $query->orderBy('created_at', 'desc');

            if ($perPage) {
                $result = $query->paginate(intval($perPage));

                return $this->paginatedResponse($result, 'User product URLs fetched successfully.');
            } else {
                $result = $query->get();

                return $this->okResponse(
                    $result,
                    'User product URLs fetched successfully.'
                );
            }
        } catch (Exception $e) {
            return $this->serverErrorResponse('An unexpected error occurred. Please try again later.');
        }
    }
    public function getByAdmin(Request $request, $userId)
    {
        try {
            $admin = auth('admin')->user();

            if (!$admin) {
                return $this->unauthorizedResponse('Admin authentication required.');
            }
            // Fetch user products
            $data = UserProductUrl::where('user_id', $userId)->get();

            if ($data->isEmpty()) {
                return $this->notFoundResponse('No records found for this user.');
            }

            // Return success response
            return $this->okResponse(
                $data,
                'Data fetched successfully.'
            );
        } catch (Exception $e) {
            return $this->serverErrorResponse('An unexpected error occurred. Please try again later.');
        }
    }

    public function ProductUrlRowsJson(Request $request)
    {
        try {
            $admin = auth('admin')->user();

            if (!in_array($admin->role, [1, 2])) {
                return $this->unauthorizedResponse('Authentication Required');
            }

            // Eager load relationships
            $products = UserProductUrl::with(['user', 'productCategory', 'productSubCategory', 'product'])->get();

            // Format as JSON
            $data = $products->map(function ($product) {
                return [
                    'id' => $product->id,
                    'user' => ($product->user->full_name ?? '-') . ' (' . ($product->user->phone ?? '-') . ')',
                    'product_category' => $product->productCategory->product_category ?? '-',
                    'sub_category' => $product->productSubCategory->sub_category ?? '-',
                    'product_name' => $product->product->product_name ?? '-',
                    'portal_url' => $product->portal_url ?? '-',
                    'portal_username' => $product->portal_username ?? '-',
                    'portal_password' => $product->portal_password ?? '-',
                    'created_at' => $product->created_at->toDateTimeString(),
                ];
            });

            return $this->okResponse($data, 'Product URL data fetched successfully');
        } catch (Exception $e) {
            Log::error('ProductUrlRowsJson error: ' . $e->getMessage());
            return $this->serverErrorResponse('An error occurred while generating the product data', $e->getMessage());
        }
    }
}
