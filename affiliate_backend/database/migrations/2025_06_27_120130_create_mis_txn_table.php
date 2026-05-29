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
        Schema::create('mis_txn', function (Blueprint $table) {
            $table->id('id');
            $table->unsignedBigInteger('mapped_id')->nullable();
            $table->string('lead_name')->nullable();
            $table->string('product_id')->nullable();
            $table->string('city')->nullable();
            $table->unsignedBigInteger('product_category_id')->nullable();
            $table->unsignedBigInteger('product_sub_category_id')->nullable();
            $table->string('transaction_number')->nullable();
            $table->string('transaction_status')->nullable();
            $table->text('transaction_remark')->nullable();
            $table->decimal('amount', 10, 2)->nullable();
            $table->date('date')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('mis_txn');
    }
};
