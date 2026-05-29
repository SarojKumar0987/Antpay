<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddProductIdToProductCommissionsTable extends Migration
{
    public function up()
    {
        Schema::table('product_commissions', function (Blueprint $table) {
            $table->unsignedBigInteger('product_id')->after('id'); // Adjust position if needed

            // Add foreign key constraint
            $table->foreign('product_id')
                  ->references('id')
                  ->on('products')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::table('product_commissions', function (Blueprint $table) {
            // Drop foreign key and column
            $table->dropForeign(['product_id']);
            $table->dropColumn('product_id');
        });
    }
}
