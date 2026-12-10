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
            $table->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('author_name')->nullable();
            $table->foreignId('author_id')->nullable()->change();
            $table->foreignId('publisher_id')->nullable()->change();
            $table->string('isbn', 17)->nullable()->change();
            $table->decimal('price', 8, 2)->nullable()->change();
            $table->text('description')->nullable()->change();
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('books') && DB::table('books')
            ->whereNull('author_id')
            ->orWhereNull('publisher_id')
            ->orWhereNull('isbn')
            ->orWhereNull('price')
            ->orWhereNull('description')
            ->exists()) {
            throw new RuntimeException('Cannot remove user book upload support while books have empty catalog fields.');
        }

        Schema::table('books', function (Blueprint $table) {
            $table->dropForeign(['owner_id']);
            $table->dropColumn(['owner_id', 'author_name']);
            $table->foreignId('author_id')->nullable(false)->change();
            $table->foreignId('publisher_id')->nullable(false)->change();
            $table->string('isbn', 17)->nullable(false)->change();
            $table->decimal('price', 8, 2)->nullable(false)->change();
            $table->text('description')->nullable(false)->change();
        });
    }
};
