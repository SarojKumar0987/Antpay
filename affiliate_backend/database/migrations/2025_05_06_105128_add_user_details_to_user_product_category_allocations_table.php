<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddUserDetailsToUserProductCategoryAllocationsTable extends Migration
{
    public function up()
    {
        Schema::table('user_product_category_allocations', function (Blueprint $table) {
            $table->json('user_details')->nullable()->after('user_id');
        });
    }

    public function down()
    {
        Schema::table('user_product_category_allocations', function (Blueprint $table) {
            $table->dropColumn('user_details');
        });
    }
}

