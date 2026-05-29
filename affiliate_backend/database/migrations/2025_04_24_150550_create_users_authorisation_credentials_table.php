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
        Schema::create('users_authorisation_credentials', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('users_id');
            $table->unsignedBigInteger('product_id')->unique();
            $table->unsignedBigInteger('assigned_by');
            $table->enum('authorisation_status', ['Assigned', 'Not_assigned'])->default('Not_assigned');
            $table->string('portal_url', 255)->nullable();
            $table->string('portal_username', 100)->nullable();
            $table->string('portal_password', 100)->nullable();

            // Foreign key constraints
            $table->foreign('users_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('product_id')->references('id')->on('products')->onDelete('cascade');
            $table->foreign('assigned_by')->references('id')->on('admins')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users_authorisation_credentials');
    }
};
