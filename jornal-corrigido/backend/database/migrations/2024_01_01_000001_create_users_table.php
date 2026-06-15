<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->string('team')->default('redacao')->comment('redacao|video|foto|midia|entrevista');
            $table->enum('hier', ['superadmin', 'professor', 'lider', 'membro'])->default('membro');
            $table->enum('status', ['active', 'suspended', 'pending'])->default('active');
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
