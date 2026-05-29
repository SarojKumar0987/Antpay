<?php

namespace App\Http\Controllers\ThirdPartyApi;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Traits\ApiResponse;
use App\Helpers\LoneValidation;
use Exception;
use Illuminate\Support\Facades\Log;
use OpenApi\Annotations as OA;

class LoanController extends Controller
{
    use ApiResponse;
    public function ProcessedLoan(Request $request)
    {
        try {
            $validationResult = LoneValidation::Processed($request);
            if ($validationResult !== true) {
                return $this->validationErrorResponse($validationResult);
            }

            $data = [
                'product_category_id' => $request->input('product_category_id'),
                'name'                => $request->input('name'),
                'mobile'              => $request->input('mobile'),
                'email'               => $request->input('email'),
                'pincode'             => $request->input('pincode'),
                'loanAmount'          => $request->input('loanAmount'),
            ];

            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, 'https://api.loanservice.com/api/v1/lead');
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'Authorization: Bearer your_api_key_here',
            ]);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

            if (curl_errno($ch)) {
                return $this->serverErrorResponse('cURL Error: ' . curl_error($ch));
            }

            curl_close($ch);

            return $this->okResponse([
                'status'   => $httpCode,
                'response' => json_decode($response, true),
            ], 'Lead processed successfully');
        } catch (Exception $e) {
            return $this->serverErrorResponse('Server Error: ' . $e->getMessage());
        }
    }
}
