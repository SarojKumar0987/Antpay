<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
  public function up()
{
    Schema::table('tickets', function (Blueprint $table) {
        $table->unsignedBigInteger('subject_ticket_id')->nullable()->after('subject');

        // Add foreign key constraint
        $table->foreign('subject_ticket_id')
              ->references('id')->on('tickets_subject')
              ->onDelete('set null');
    });
}

public function down()
{
    Schema::table('tickets', function (Blueprint $table) {
        $table->dropForeign(['subject_ticket_id']);
        $table->dropColumn('subject_ticket_id');
    });
}

};
