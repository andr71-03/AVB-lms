<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('books', function (Blueprint $table) {
            $table->longText('content')->nullable();
        });

        DB::table('books')
            ->whereNull('content')
            ->update(['content' => 'Content has not been added for this book yet.']);

        Schema::table('books', function (Blueprint $table) {
            $table->longText('content')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('books', function (Blueprint $table) {
            $table->dropColumn('content');
        });
    }
};
