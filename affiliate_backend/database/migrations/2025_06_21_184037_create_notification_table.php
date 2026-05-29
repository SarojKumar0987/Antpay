<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('notification', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('identifier')->nullable();
            $table->text('message')->nullable();
            $table->string('type')->nullable();
            $table->string('notifiable')->nullable();
            $table->json('details')->nullable(); // or use ->text() if preferred
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            // Foreign key (optional, only if you want strict relation)
            // $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void {
        Schema::dropIfExists('notification');
    }
};
