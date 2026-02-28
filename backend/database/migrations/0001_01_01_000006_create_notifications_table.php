<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration 
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->onDelete('cascade');
            $table->foreignId('recipient_id')->nullable()->constrained('users')->onDelete('set null');
            $table->string('recipient_email')->nullable();
            $table->enum('type', ['email', 'sms', 'web_push', 'internal']);
            $table->string('channel')->default('smtp'); // smtp, twilio, push, internal
            $table->string('subject')->nullable();
            $table->text('message');
            $table->boolean('is_sent')->default(false);
            $table->boolean('is_read')->default(false);
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->index(['recipient_id', 'is_read']);
            $table->index('order_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
