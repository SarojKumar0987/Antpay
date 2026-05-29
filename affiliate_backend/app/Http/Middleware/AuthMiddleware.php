<?php

namespace App\Http\Middleware;

use Closure;
use Exception;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use Tymon\JWTAuth\Facades\JWTAuth;
use Symfony\Component\HttpFoundation\Response;

class AuthMiddleware
{
    use ApiResponse;

    public function handle(Request $request, Closure $next, $guard)
    {
        try {
            auth()->shouldUse($guard); // 'admin' or 'user'

            $token = JWTAuth::getToken();
            $payload = JWTAuth::parseToken()->getPayload();

            // Check token and guard match
            if (!$token || $payload->get('guard') !== $guard) {
                return $this->unauthorizedResponse('Guard Mismatch or Invalid Token');
            }

            if (!$user = JWTAuth::parseToken()->authenticate()) {
                return $this->unauthorizedResponse('Unauthorized');
            }
            if (!auth($guard)->check()) {
                return $this->unauthorizedResponse('Unauthorized');
            }
            if ($user->secret_id !== $payload->get('secret_id')) {
                return $this->unauthorizedResponse('Token Integrity Failed');
            }

            if ($guard === 'admin' && !($user instanceof \App\Models\Admin)) {
                return $this->unauthorizedResponse('Access denied: Admins only');
            }

            if ($guard === 'user' && !($user instanceof \App\Models\User)) {
                return $this->unauthorizedResponse('Access denied: Users only');
            }

            return $next($request);

        } catch (Exception $e) {
            return $this->unauthorizedResponse('Token is invalid or expired');
        }
    }
}
