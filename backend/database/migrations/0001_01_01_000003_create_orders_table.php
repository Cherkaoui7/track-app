<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration 
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();
            $table->string('tracking_code')->unique();
            $table->foreignId('customer_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('status_id')->constrained('order_statuses')->onDelete('restrict');

            // Client info
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone')->nullable();

            // Addresses
            $table->text('shipping_address');
            $table->string('shipping_city');
            $table->string('shipping_postal_code');
            $table->string('shipping_country')->default('MA');
            $table->text('billing_address')->nullable();

            // Order details
            $table->decimal('total_amount', 10, 2);
            $table->string('currency', 3)->default('MAD');
            $table->boolean('is_express')->default(false);
            $table->string('carrier')->nullable(); // DHL, FedEx, Chronopost, etc.
            $table->string('carrier_tracking_number')->nullable();

            // Dates
            $table->timestamp('estimated_delivery_at')->nullable();
            $table->timestamp('delivered_at')->nullable();

            // Notes
            $table->text('notes')->nullable();

            $table->timestamps();

            // Indexes for performance
            $table->index('status_id');
            $table->index('tracking_code');
            $table->index('created_at');
            $table->index('estimated_delivery_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
