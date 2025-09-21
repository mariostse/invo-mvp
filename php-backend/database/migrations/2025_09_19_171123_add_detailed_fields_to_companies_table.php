<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            // Add detailed address fields
            $table->string('address_line1')->nullable();
            $table->string('address_line2')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->string('postal_code')->nullable();
            $table->string('country')->nullable();
            
            // Add business fields
            $table->string('tax_number')->nullable();
            $table->string('currency')->default('USD');
            $table->integer('payment_terms')->default(30);
            $table->string('timezone')->default('America/New_York');
            $table->string('language')->default('en');
            
            // Rename logo to logo_url for consistency
            $table->renameColumn('logo', 'logo_url');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            // Remove added fields
            $table->dropColumn([
                'address_line1',
                'address_line2', 
                'city',
                'state',
                'postal_code',
                'country',
                'tax_number',
                'currency',
                'payment_terms',
                'timezone',
                'language'
            ]);
            
            // Rename logo_url back to logo
            $table->renameColumn('logo_url', 'logo');
        });
    }
};
