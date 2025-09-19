<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create a demo user
        $user = User::create([
            'first_name' => 'John',
            'last_name' => 'Doe',
            'email' => 'john@example.com',
            'password' => Hash::make('password'),
            'phone' => '+1-555-0123',
            'company' => 'Acme Corp',
            'position' => 'CEO',
            'timezone' => 'America/New_York',
            'language' => 'en',
        ]);

        // Create company profile
        $company = Company::create([
            'user_id' => $user->id,
            'name' => 'Your Company',
            'email' => 'contact@yourcompany.com',
            'phone' => '+1-555-0123',
            'website' => 'https://yourcompany.com',
            'tax_number' => 'TAX123456789',
            'address_line1' => '123 Business St',
            'address_line2' => 'Suite 100',
            'city' => 'New York',
            'state' => 'NY',
            'postal_code' => '10001',
            'country' => 'United States',
            'currency' => 'USD',
            'payment_terms' => 30,
            'timezone' => 'America/New_York',
            'language' => 'en',
        ]);

        // Create sample customers
        $customers = [
            [
                'name' => 'Alice Johnson',
                'email' => 'alice@company.com',
                'phone' => '+1-555-0101',
                'address_line1' => '456 Client Ave',
                'city' => 'Boston',
                'state' => 'MA',
                'postal_code' => '02101',
                'country' => 'United States',
            ],
            [
                'name' => 'Bob Smith',
                'email' => 'bob@business.com',
                'phone' => '+1-555-0102',
                'address_line1' => '789 Customer St',
                'city' => 'Chicago',
                'state' => 'IL',
                'postal_code' => '60601',
                'country' => 'United States',
            ],
        ];

        foreach ($customers as $customerData) {
            Customer::create(array_merge($customerData, ['user_id' => $user->id]));
        }

        // Create sample invoices
        $invoice1 = Invoice::create([
            'user_id' => $user->id,
            'customer_id' => 1,
            'invoice_number' => 'INV-001',
            'status' => 'sent',
            'issue_date' => now()->subDays(5),
            'due_date' => now()->addDays(25),
            'payment_terms' => 30,
            'currency' => 'USD',
            'subtotal' => 1000.00,
            'tax_rate' => 8.5,
            'tax_amount' => 85.00,
            'total' => 1085.00,
            'notes' => 'Thank you for your business!',
        ]);

        InvoiceItem::create([
            'invoice_id' => $invoice1->id,
            'description' => 'Web Development Services',
            'quantity' => 40,
            'rate' => 25.00,
            'amount' => 1000.00,
        ]);

        $invoice2 = Invoice::create([
            'user_id' => $user->id,
            'customer_id' => 2,
            'invoice_number' => 'INV-002',
            'status' => 'draft',
            'issue_date' => now(),
            'due_date' => now()->addDays(30),
            'payment_terms' => 30,
            'currency' => 'USD',
            'subtotal' => 500.00,
            'tax_rate' => 8.5,
            'tax_amount' => 42.50,
            'total' => 542.50,
        ]);

        InvoiceItem::create([
            'invoice_id' => $invoice2->id,
            'description' => 'Consulting Services',
            'quantity' => 20,
            'rate' => 25.00,
            'amount' => 500.00,
        ]);
    }
}
