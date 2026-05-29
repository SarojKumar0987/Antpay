<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateUserProductCategoryAllocationsTable extends Migration
{
    public function up()
    {
        Schema::create('user_product_category_allocations', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('user_id');

            $table->json('allocated_product_categories');

            $table->string('remarks')->nullable();
            $table->unsignedBigInteger('assigned_by');

            $table->timestamps();

            $table->foreign('user_id')
                  ->references('id')->on('users')
                  ->onDelete('cascade');

            $table->foreign('assigned_by')
                  ->references('id')->on('admins')
                  ->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('user_product_category_allocations');
    }
}
