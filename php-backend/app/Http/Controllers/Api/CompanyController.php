<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateCompanyProfileRequest;
use App\Models\Company;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class CompanyController extends Controller
{
    public function profile(): JsonResponse
    {
        $user = Auth::user();
        $company = $user->company;
        
        if (!$company) {
            return response()->json([
                'data' => [
                    'id' => null,
                    'name' => '',
                    'email' => '',
                    'phone' => '',
                    'website' => '',
                    'taxNumber' => '',
                    'addressLine1' => '',
                    'addressLine2' => '',
                    'city' => '',
                    'state' => '',
                    'postalCode' => '',
                    'country' => 'United States',
                    'currency' => 'USD',
                    'paymentTerms' => 30,
                    'timezone' => 'America/New_York',
                    'language' => 'en',
                    'logoUrl' => '',
                    'created_at' => null,
                    'updated_at' => null,
                ]
            ]);
        }
        
        return response()->json([
            'data' => [
                'id' => $company->id,
                'name' => $company->name,
                'email' => $company->email,
                'phone' => $company->phone,
                'website' => $company->website,
                'taxNumber' => $company->tax_number,
                'addressLine1' => $company->address_line1,
                'addressLine2' => $company->address_line2,
                'city' => $company->city,
                'state' => $company->state,
                'postalCode' => $company->postal_code,
                'country' => $company->country,
                'currency' => $company->currency,
                'paymentTerms' => $company->payment_terms,
                'timezone' => $company->timezone,
                'language' => $company->language,
                'logoUrl' => $company->logo_url,
                'created_at' => $company->created_at->toISOString(),
                'updated_at' => $company->updated_at->toISOString(),
            ]
        ]);
    }

    public function updateProfile(UpdateCompanyProfileRequest $request): JsonResponse
    {
        $user = Auth::user();
        $company = $user->company;
        
        if (!$company) {
            $company = $user->company()->create($request->validated());
        } else {
            $company->update($request->validated());
        }
        
        return response()->json([
            'data' => [
                'id' => $company->id,
                'name' => $company->name,
                'email' => $company->email,
                'phone' => $company->phone,
                'website' => $company->website,
                'taxNumber' => $company->tax_number,
                'addressLine1' => $company->address_line1,
                'addressLine2' => $company->address_line2,
                'city' => $company->city,
                'state' => $company->state,
                'postalCode' => $company->postal_code,
                'country' => $company->country,
                'currency' => $company->currency,
                'paymentTerms' => $company->payment_terms,
                'timezone' => $company->timezone,
                'language' => $company->language,
                'logoUrl' => $company->logo_url,
                'created_at' => $company->created_at->toISOString(),
                'updated_at' => $company->updated_at->toISOString(),
            ],
            'message' => 'Company profile updated successfully'
        ]);
    }
}
