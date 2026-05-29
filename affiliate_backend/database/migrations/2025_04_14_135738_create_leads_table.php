
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('product_category_id');
            $table->unsignedBigInteger('product_sub_category_id');
            $table->string('name');
            $table->string('email');
            $table->string('pan_no');
            $table->string('company_name');
            $table->text('address');
            $table->string('pin_code');
            $table->string('phone');
            $table->string('employment_status');
            $table->decimal('monthly_income', 10, 2);
            $table->string('city');
            $table->string('state');
            $table->boolean('is_verified')->default(false);
            $table->string('otp')->nullable();
            $table->timestamp('otp_expires_at')->nullable();
            $table->tinyInteger('eligibility_status')->default(0)->comment('0 = Not Required, 1 = Eligible, 2 = Not Eligible');
            $table->text('eligibility_remark')->nullable();
            $table->text('application_remark')->nullable();
            $table->tinyInteger('application_status')->default(2)->comment('1 = New, 2 = In Process, 3 = Submitted, 4 = Progress, 5 = Approved, 6 = Rejected');
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('product_category_id')->references('id')->on('product_categories')->onDelete('cascade');
            $table->foreign('product_sub_category_id')->references('id')->on('product_sub_categories')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leads');
    }
};
