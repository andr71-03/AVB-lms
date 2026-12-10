<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_role_limits', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary();
            $table->unsignedTinyInteger('max_admins');
        });

        DB::table('admin_role_limits')->insert([
            'id' => 1,
            'max_admins' => 3,
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_role_limits');
    }
};
