<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateLmsTable extends Migration
{
    public function up()
    {
        Schema::create('lms', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('product_category_id'); // New field
            $table->string('duration');
             $table->string('title');
            $table->string('file'); // store video/pdf file path
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestamps();

            // Optional: Add foreign key if product_categories table exists
            $table->foreign('product_category_id')->references('id')->on('product_categories')->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('lms');
    }
}
