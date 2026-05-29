<?php


use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class MakePortalFieldsNullableInUserProductUrlsTable extends Migration
{
    public function up()
    {
        Schema::table('user_product_urls', function (Blueprint $table) {
            $table->string('portal_url')->nullable()->change();
            $table->string('portal_username')->nullable()->change();
            $table->string('portal_password')->nullable()->change();
        });
    }

    public function down()
    {
        Schema::table('user_product_urls', function (Blueprint $table) {
            $table->string('portal_url')->nullable(false)->change();
            $table->string('portal_username')->nullable(false)->change();
            $table->string('portal_password')->nullable(false)->change();
        });
    }
}
