<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateCompanyProfileRequest;
use App\Models\Company;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class CompanyController extends Controller
{
    public function profile(): JsonResponse
    {
        // For now, get the first company record or create a default one
        $company = \App\Models\Company::first();
        
        if (!$company) {
            // Create a default company record if none exists
            $company = \App\Models\Company::create([
                'user_id' => 1, // Default user ID
                'name' => 'Your Company',
                'email' => '',
                'phone' => '',
                'website' => '',
                'tax_number' => '',
                'address_line1' => '',
                'address_line2' => '',
                'city' => '',
                'state' => '',
                'postal_code' => '',
                'country' => 'United States',
                'currency' => 'USD',
                'payment_terms' => 30,
                'timezone' => 'America/New_York',
                'language' => 'en',
                'logo_url' => '',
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

    public function updateProfile(Request $request): JsonResponse
    {
        // Validate the request data
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:20',
            'website' => 'nullable|url|max:255',
            'taxNumber' => 'nullable|string|max:50',
            'addressLine1' => 'nullable|string|max:255',
            'addressLine2' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'postalCode' => 'nullable|string|max:20',
            'country' => 'nullable|string|max:100',
            'currency' => 'nullable|string|max:3',
            'paymentTerms' => 'nullable|integer|min:0|max:365',
            'timezone' => 'nullable|string|max:50',
            'language' => 'nullable|string|max:10',
            'logoUrl' => 'nullable|string|max:500',
        ]);

        // Get or create the company record
        $company = \App\Models\Company::first();
        
        if (!$company) {
            // Create a new company record
            $company = \App\Models\Company::create([
                'user_id' => 1, // Default user ID
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? '',
                'website' => $validated['website'] ?? '',
                'tax_number' => $validated['taxNumber'] ?? '',
                'address_line1' => $validated['addressLine1'] ?? '',
                'address_line2' => $validated['addressLine2'] ?? '',
                'city' => $validated['city'] ?? '',
                'state' => $validated['state'] ?? '',
                'postal_code' => $validated['postalCode'] ?? '',
                'country' => $validated['country'] ?? 'United States',
                'currency' => $validated['currency'] ?? 'USD',
                'payment_terms' => $validated['paymentTerms'] ?? 30,
                'timezone' => $validated['timezone'] ?? 'America/New_York',
                'language' => $validated['language'] ?? 'en',
                'logo_url' => $validated['logoUrl'] ?? '',
            ]);
        } else {
            // Update existing company record
            $company->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? '',
                'website' => $validated['website'] ?? '',
                'tax_number' => $validated['taxNumber'] ?? '',
                'address_line1' => $validated['addressLine1'] ?? '',
                'address_line2' => $validated['addressLine2'] ?? '',
                'city' => $validated['city'] ?? '',
                'state' => $validated['state'] ?? '',
                'postal_code' => $validated['postalCode'] ?? '',
                'country' => $validated['country'] ?? 'United States',
                'currency' => $validated['currency'] ?? 'USD',
                'payment_terms' => $validated['paymentTerms'] ?? 30,
                'timezone' => $validated['timezone'] ?? 'America/New_York',
                'language' => $validated['language'] ?? 'en',
                'logo_url' => $validated['logoUrl'] ?? '',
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
            ],
            'message' => 'Company profile updated successfully'
        ]);
    }

    public function uploadLogo(Request $request): JsonResponse
    {
        $request->validate([
            'logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:5120', // 5MB max
        ]);

        try {
            $logoPath = $request->file('logo')->store('company-logos', 'public');
            $logoUrl = '/storage/' . $logoPath;

            // Get or create the company record and update the logo URL
            $company = \App\Models\Company::first();
            
            // Debug logging
            error_log("Company found: " . ($company ? 'YES' : 'NO'));
            if ($company) {
                error_log("Company ID: " . $company->id);
                error_log("Current logo_url: " . $company->logo_url);
            }
            
            if (!$company) {
                // Create a new company record if none exists
                error_log("Creating new company record");
                $company = \App\Models\Company::create([
                    'user_id' => 1, // Default user ID
                    'name' => 'Your Company',
                    'email' => '',
                    'phone' => '',
                    'website' => '',
                    'tax_number' => '',
                    'address_line1' => '',
                    'address_line2' => '',
                    'city' => '',
                    'state' => '',
                    'postal_code' => '',
                    'country' => 'United States',
                    'currency' => 'USD',
                    'payment_terms' => 30,
                    'timezone' => 'America/New_York',
                    'language' => 'en',
                    'logo_url' => $logoUrl,
                ]);
                error_log("New company created with logo_url: " . $logoUrl);
            } else {
                // Update existing company record with new logo URL
                error_log("Updating existing company with logo_url: " . $logoUrl);
                $result = $company->update(['logo_url' => $logoUrl]);
                error_log("Update result: " . ($result ? 'SUCCESS' : 'FAILED'));
                
                // Refresh the model to get updated data
                $company->refresh();
                error_log("Updated logo_url: " . $company->logo_url);
            }

            return response()->json([
                'message' => 'Logo uploaded successfully',
                'logoUrl' => $logoUrl
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to upload logo: ' . $e->getMessage()
            ], 500);
        }
    }

    public function deleteLogo(): JsonResponse
    {
        try {
            // Get the company record and clear the logo URL
            $company = \App\Models\Company::first();
            
            if ($company && $company->logo_url) {
                // Optionally delete the actual file from storage
                $logoPath = str_replace('/storage/', '', $company->logo_url);
                if (\Illuminate\Support\Facades\Storage::disk('public')->exists($logoPath)) {
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($logoPath);
                }
                
                // Clear the logo URL from the database
                $company->update(['logo_url' => '']);
            }

            return response()->json([
                'message' => 'Logo deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to delete logo: ' . $e->getMessage()
            ], 500);
        }
    }
}
