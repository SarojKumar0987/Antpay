<?php

namespace App\Traits;

/**
 * ApiResponse Trait
 *
 * Provides standardized JSON response methods for API controllers with proper HTTP status codes,
 * consistent message formats, and data handling.
 */
trait ApiResponse
{
    /**
     * Base structure for API responses
     */
    private function baseResponse($status, $message = null, $data = null, $errors = null, $code)
    {
        $response = [
            'status' => $status,
            'message' => $message,
        ];

        if ($data !== null) {
            $response['data'] = $data;
        }

        if ($errors !== null) {
            $response['errors'] = $errors;
        }

        return response()->json($response, $code);
    }

    // 2xx Success Responses

    /**
     * 200 OK - Standard success response
     */
    public function okResponse($data = null, $message = 'Request processed successfully')
    {
        return $this->baseResponse(true, $message, $data, null, 200);
    }

    /**
     * 201 Created - Resource created successfully
     */
    public function createdResponse($data = null, $message = 'Resource created successfully')
    {
        return $this->baseResponse(true, $message, $data, null, 201);
    }

    /**
     * 202 Accepted - Request accepted for processing
     */
    public function acceptedResponse($data = null, $message = 'Request accepted for processing')
    {
        return $this->baseResponse(true, $message, $data, null, 202);
    }

    /**
     * 204 No Content - Successful request with no content to return
     */
    public function noContentResponse($message = 'Request processed successfully')
    {
        return $this->baseResponse(true, $message, null, null, 204);
    }

    // 4xx Client Error Responses

    /**
     * 400 Bad Request - Generic client error
     */
    public function badRequestResponse($message = 'Bad request', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 400);
    }

    /**
     * 401 Unauthorized - Authentication required
     */
    public function unauthorizedResponse($message = 'Unauthorized access', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 401);
    }

    /**
     * 403 Forbidden - Authenticated but not authorized
     */
    public function forbiddenResponse($message = 'Forbidden access', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 403);
    }

    /**
     * 404 Not Found - Resource not found
     */
    public function notFoundResponse($message = 'Resource not found', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 404);
    }

    /**
     * 405 Method Not Allowed - Invalid HTTP method
     */
    public function methodNotAllowedResponse($message = 'Method not allowed', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 405);
    }

    /**
     * 422 Unprocessable Entity - Validation errors
     */
    public function validationErrorResponse($message = 'Validation failed', $errors = null,$statusCode = 422)
    {
        return response()->json([
            'status' => false,
            'message' => $message,
            'errors'  => $errors
        ], $statusCode);
    }

    /**
     * 429 Too Many Requests - Rate limiting
     */
    public function tooManyRequestsResponse($message = 'Too many requests', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 429);
    }

    // 5xx Server Error Responses

    /**
     * 500 Internal Server Error - Generic server error
     */
    public function serverErrorResponse($message = 'Internal server error', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 500);
    }

    /**
     * 501 Not Implemented - Unsupported functionality
     */
    public function notImplementedResponse($message = 'Feature not implemented', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 501);
    }

    /**
     * 503 Service Unavailable - Maintenance or overloaded
     */
    public function serviceUnavailableResponse($message = 'Service temporarily unavailable', $errors = null)
    {
        return $this->baseResponse(false, $message, null, $errors, 503);
    }

    /**
     * Paginated response for collections
     */
    public function paginatedResponse($data, $message = 'Data retrieved successfully')
    {
        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $data->items(),
            'meta' => [
                'current_page' => $data->currentPage(),
                'last_page' => $data->lastPage(),
                'per_page' => $data->perPage(),
                'total' => $data->total(),
                'from' => $data->firstItem(),
                'to' => $data->lastItem(),
            ],
            'links' => [
                'first' => $data->url(1),
                'last' => $data->url($data->lastPage()),
                'prev' => $data->previousPageUrl(),
                'next' => $data->nextPageUrl(),
            ]
        ]);
    }
}
