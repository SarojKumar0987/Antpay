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
        Schema::table('lead_additional_data', function (Blueprint $table) {
            $table->decimal('amount', 10, 2)->nullable()->after('additional_data');
            $table->string('transaction_number')->nullable()->unique();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lead_additional_data', function (Blueprint $table) {
            $table->dropUnique(['transaction_number']);
            $table->dropColumn(['amount', 'transaction_number']);
        });
    }
};
