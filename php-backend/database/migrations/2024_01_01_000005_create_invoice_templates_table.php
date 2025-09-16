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
        Schema::create('invoice_templates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('category')->default('custom');
            $table->longText('html_template');
            $table->longText('css_styles');
            $table->string('preview_image')->nullable();
            $table->boolean('is_customizable')->default(true);
            $table->boolean('is_default')->default(false);
            $table->integer('usage_count')->default(0);
            $table->timestamp('last_used')->nullable();
            $table->json('template_data')->nullable();
            $table->timestamps();
            $table->softDeletes();
            
            $table->index(['user_id']);
            $table->index(['category']);
            $table->index(['is_default']);
            $table->index(['is_customizable']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoice_templates');
    }
};
