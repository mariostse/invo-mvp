<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\InvoiceItem;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create sample customers (without user_id dependency)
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
            Customer::create($customerData);
        }

        // Create sample invoices (without user_id dependency)
        $invoice1 = Invoice::create([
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
