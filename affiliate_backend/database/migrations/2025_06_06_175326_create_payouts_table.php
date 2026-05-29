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
        Schema::create('payouts', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('bank_name');
            $table->string('ifsc_code');
            $table->string('bank_account');
            $table->decimal('amount', 10, 2);
            $table->string('bank_txn_id')->nullable();
            $table->string('payout_txn_id')->unique();
            $table->enum('status', ['1', '2', '3', '4'])->default('4')
                ->comment('1 = In Process, 2 = Successfully, 3 = Rejected, 4 = Pending');
            $table->string('remarks')->nullable();
            $table->timestamps();

            // Foreign key constraint
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payouts');
    }
};
