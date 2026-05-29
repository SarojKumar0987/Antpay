<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddFileToTicketsAndTicketResponses extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->string('attachment')->nullable()->after('description'); // for JPG, PNG, PDF
            $table->string('tranjection_id')->nullable(); // for JPG, PNG, PDF
        });

        Schema::table('ticket_responses', function (Blueprint $table) {
            $table->string('attachment')->nullable()->after('message'); // for JPG, PNG, PDF
        });
    }

    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropColumn('attachment');
        });

        Schema::table('ticket_responses', function (Blueprint $table) {
            $table->dropColumn('attachment');
        });
    }
}
