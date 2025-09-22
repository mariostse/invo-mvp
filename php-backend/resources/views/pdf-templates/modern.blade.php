{{-- Modern Template - matches frontend InvoiceLivePreview Modern layout exactly --}}
<div class="bg-white rounded-xl shadow-2xl overflow-hidden">
    {{-- Header --}}
    <div class="p-5 bg-gradient-to-br from-[{{ $customization['primary_color'] ?? '#96ff01' }}] to-[{{ $customization['primary_color'] ?? '#7acc00' }}] border-l-4" style="border-left-color: {{ $customization['primary_color'] ?? '#96ff01' }}; background: {{ $customization['header_background_color'] ?? '#f3f4f6' }};">
        <div class="flex justify-between items-start">
            <div class="flex-1">
                @if(($customization['show_logo'] ?? true) && !empty($companyData['logo_url']))
                    <img src="{{ $companyData['logo_url'] }}" alt="Company Logo" class="max-h-16 mb-4">
                @endif
                <div class="text-xl font-bold header-text-primary mb-2">{{ $companyData['name'] ?? 'Your Company' }}</div>
                @if($customization['show_company_address'] ?? true)
                    <div class="text-sm header-text-secondary">
                        @if(!empty($companyData['address_line1']))
                            <p>{{ $companyData['address_line1'] }}{{ !empty($companyData['address_line2']) ? ', ' . $companyData['address_line2'] : '' }}</p>
                        @endif
                        @if(!empty($companyData['city']))
                            <p>{{ $companyData['city'] }}{{ !empty($companyData['state']) ? ', ' . $companyData['state'] : '' }}{{ !empty($companyData['postal_code']) ? ' ' . $companyData['postal_code'] : '' }}</p>
                        @endif
                        @if(!empty($companyData['country']))
                            <p>{{ $companyData['country'] }}</p>
                        @endif
                    </div>
                @endif
            </div>
            <div class="text-center">
                <div class="text-2xl font-bold mb-2">INVOICE</div>
                <div class="text-lg">{{ $invoiceData['invoice_number'] ?? '' }}</div>
            </div>
        </div>
    </div>

    {{-- Content --}}
    <div class="p-6">
        {{-- Invoice Details --}}
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {{-- Bill To --}}
            <div>
                <h3 class="text-lg font-bold text-gray-900 mb-4">Bill To</h3>
                <div class="text-gray-700">
                    <div class="font-semibold text-lg mb-2">{{ $invoiceData['customer_name'] ?? 'No client name' }}</div>
                    @if(!empty($invoiceData['customer_email']))
                        <div class="text-sm mb-2">{{ $invoiceData['customer_email'] }}</div>
                    @endif
                    @if(!empty($invoiceData['customer_address']) || !empty($invoiceData['customer_city']))
                        <div class="text-sm">
                            @if(!empty($invoiceData['customer_address']))
                                <div>{{ $invoiceData['customer_address'] }}</div>
                            @endif
                            @if(!empty($invoiceData['customer_city']))
                                <div>{{ $invoiceData['customer_city'] }}{{ !empty($invoiceData['customer_state']) ? ', ' . $invoiceData['customer_state'] : '' }}{{ !empty($invoiceData['customer_zip_code']) ? ' ' . $invoiceData['customer_zip_code'] : '' }}</div>
                            @endif
                            @if(!empty($invoiceData['customer_country']))
                                <div>{{ $invoiceData['customer_country'] }}</div>
                            @endif
                        </div>
                    @endif
                </div>
            </div>

            {{-- Invoice Meta --}}
            <div class="bg-gray-50 p-4 rounded-lg">
                <h3 class="text-lg font-bold text-gray-900 mb-4">Invoice Details</h3>
                <div class="space-y-2">
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Issue Date:</span>
                        <span class="text-sm font-medium text-gray-900">{{ $invoiceData['issue_date'] ?? '' }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Due Date:</span>
                        <span class="text-sm font-medium text-gray-900">{{ $invoiceData['due_date'] ?? '' }}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-sm text-gray-600">Status:</span>
                        <span class="text-sm font-medium text-gray-900">{{ $invoiceData['status'] ?? 'Draft' }}</span>
                    </div>
                </div>
            </div>
        </div>

        {{-- Line Items --}}
        <div class="mb-8">
            <h3 class="text-lg font-bold text-gray-900 mb-4">Items</h3>
            <div class="overflow-hidden border border-gray-200 rounded-lg">
                <table class="w-full">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700">Description</th>
                            <th class="px-4 py-3 text-right text-sm font-semibold text-gray-700">Quantity</th>
                            <th class="px-4 py-3 text-right text-sm font-semibold text-gray-700">Rate</th>
                            <th class="px-4 py-3 text-right text-sm font-semibold text-gray-700">Total</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200">
                        @foreach($invoiceData['items'] ?? [] as $item)
                            <tr>
                                <td class="px-4 py-3">
                                    <div class="font-medium text-gray-900">{{ $item['description'] ?? '' }}</div>
                                    @if(!empty($item['notes']))
                                        <div class="text-xs text-gray-500 mt-1">{{ $item['notes'] }}</div>
                                    @endif
                                </td>
                                <td class="px-4 py-3 text-right text-gray-700">{{ $item['quantity'] ?? 1 }}</td>
                                <td class="px-4 py-3 text-right text-gray-700">${{ number_format($item['rate'] ?? 0, 2) }}</td>
                                <td class="px-4 py-3 text-right font-semibold text-gray-900">${{ number_format($item['amount'] ?? 0, 2) }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>

        {{-- Totals --}}
        <div class="mt-6">
            <div class="max-w-sm ml-auto">
                <div class="flex justify-between py-2">
                    <span class="text-gray-600">Subtotal:</span>
                    <span class="font-medium text-gray-900">${{ number_format(array_sum(array_column($invoiceData['items'] ?? [], 'amount')), 2) }}</span>
                </div>
                @if(($invoiceData['tax_rate'] ?? 0) > 0)
                    <div class="flex justify-between py-2">
                        <span class="text-gray-600">Tax ({{ $invoiceData['tax_rate'] }}%):</span>
                        <span class="font-medium text-gray-900">${{ number_format((array_sum(array_column($invoiceData['items'] ?? [], 'amount')) * ($invoiceData['tax_rate'] ?? 0) / 100), 2) }}</span>
                    </div>
                @endif
                <div class="flex justify-between py-3 border-t-2 border-gray-200 bg-gray-100 border-l-4 pl-3" style="border-left-color: {{ $customization['primary_color'] ?? '#96ff01' }};">
                    <span class="font-bold text-gray-900">Total:</span>
                    <span class="font-bold text-lg text-gray-900">${{ number_format(array_sum(array_column($invoiceData['items'] ?? [], 'amount')) + (array_sum(array_column($invoiceData['items'] ?? [], 'amount')) * ($invoiceData['tax_rate'] ?? 0) / 100), 2) }}</span>
                </div>
            </div>
        </div>

        {{-- Notes --}}
        @if(!empty($invoiceData['notes']))
            <div class="mt-8">
                <h3 class="text-lg font-bold text-gray-900 mb-3">Notes</h3>
                <div class="bg-gray-50 p-4 rounded-lg text-gray-700">
                    {!! nl2br(e($invoiceData['notes'])) !!}
                </div>
            </div>
        @endif
    </div>
</div>
