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
        Schema::create('company_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('company_name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('website')->nullable();
            $table->string('address_line1')->nullable();
            $table->string('address_line2')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->string('postal_code')->nullable();
            $table->string('country')->nullable();
            $table->string('tax_number')->nullable();
            $table->string('registration_number')->nullable();
            $table->string('logo_path')->nullable();
            $table->json('brand_colors')->nullable();
            $table->json('invoice_settings')->nullable();
            $table->json('email_settings')->nullable();
            $table->json('payment_settings')->nullable();
            $table->foreignId('default_template_id')->nullable()->constrained('invoice_templates')->onDelete('set null');
            $table->string('currency')->default('USD');
            $table->string('timezone')->default('UTC');
            $table->string('language')->default('en');
            $table->string('date_format')->default('Y-m-d');
            $table->string('number_format')->default('Y-NNNN');
            $table->timestamps();
            $table->softDeletes();
            
            $table->index(['user_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('company_profiles');
    }
};
