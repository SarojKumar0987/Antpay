<?php

namespace App\Http\Middleware;

use Closure;
use Exception;
use Tymon\JWTAuth\Facades\JWTAuth;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminAuthMiddleware
{
    public function handle(Request $request, Closure $next, $role)
    {
        try {
            // Use appropriate guard
            auth()->shouldUse($role); // 'admin' or 'user'

            // Authenticate
            if (!$user = JWTAuth::parseToken()->authenticate()) {
                return response()->json(['error' => 'Unauthorized'], Response::HTTP_UNAUTHORIZED);
            }

            // Optional: You can also check class type for more strict role checking

            if ($role === 'admin' && !($user instanceof \App\Models\Admin)) {
                return response()->json(['error' => 'Access denied: Admins only'], 403);
            }

            if ($role === 'user' && !($user instanceof \App\Models\User)) {
                return response()->json(['error' => 'Access denied: Users only'], 403);
            }


        } catch (Exception $e) {
            return response()->json(['error' => 'Token is invalid or expired'], Response::HTTP_UNAUTHORIZED);
        }

        return $next($request);
    }
}
