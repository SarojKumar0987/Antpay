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
        Schema::table('wallet_ledgers', function (Blueprint $table) {
            $table->enum('transaction_type', ['1', '2', '3', '4', '5'])
                ->nullable()
                ->default(null)
                ->after('transaction_nature')
                ->comment('1 = Refund, 2 = Deduction, 3 = Incentive, 4 = Commission, 5 = Payout');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('wallet_ledgers', function (Blueprint $table) {
            $table->dropColumn('transaction_type');
        });
    }
};
