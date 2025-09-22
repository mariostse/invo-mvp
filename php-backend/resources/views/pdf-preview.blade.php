<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice {{ $invoiceData['invoice_number'] ?? 'Preview' }}</title>
    
    <!-- Include Tailwind CSS for exact frontend matching -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Custom styles to match frontend exactly -->
    <style>
        /* Ensure print styles match screen styles exactly */
        @media print {
            body { 
                -webkit-print-color-adjust: exact; 
                color-adjust: exact; 
                print-color-adjust: exact;
            }
        }
        
        /* Custom font family support */
        body {
            font-family: {{ $customization['font_family'] ?? 'Inter' }}, sans-serif;
        }
        
        /* Primary color variable */
        :root {
            --primary-color: {{ $customization['primary_color'] ?? '#96ff01' }};
            --header-bg: {{ $customization['header_background_color'] ?? '#f3f4f6' }};
        }
        
        /* Text color calculation based on background brightness */
        .header-text-primary {
            color: {{ $headerBgColor > 170 ? '#111827' : '#FFFFFF' }};
        }
        
        .header-text-secondary {
            color: {{ $headerBgColor > 170 ? '#6B7280' : '#D1D5DB' }};
        }
    </style>
</head>
<body class="bg-white">
    <div class="max-w-4xl mx-auto p-8">
        @if($template === 'modern')
            @include('pdf-templates.modern')
        @elseif($template === 'classic')
            @include('pdf-templates.classic')
        @elseif($template === 'minimal')
            @include('pdf-templates.minimal')
        @elseif($template === 'professional')
            @include('pdf-templates.professional')
        @else
            @include('pdf-templates.modern')
        @endif
    </div>
</body>
</html>
