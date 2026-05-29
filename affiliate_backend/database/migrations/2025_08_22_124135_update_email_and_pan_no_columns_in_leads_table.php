<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            // Change existing columns to text
            $table->text('email')->nullable()->change();
            $table->text('pan_no')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            // Rollback to original varchar(255)
            $table->string('email', 255)->nullable()->change();
            $table->string('pan_no', 255)->nullable()->change();
        });
    }
};
