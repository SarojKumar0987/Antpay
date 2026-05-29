<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateLmstimingTable extends Migration
{
    public function up()
    {
        Schema::create('lmstiming', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('lms_id');
            $table->string('category');
            $table->string('title')->nullable();
            $table->string('status')->nullable();
            $table->timestamps();

            // Foreign keys
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('lms_id')->references('id')->on('lms')->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('lmstiming');
    }
}
