<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            // 'text' é palavra reservada no MySQL — usar column() com backtick via Schema é seguro no Laravel,
            // mas por clareza e compatibilidade usamos o alias explícito
            $table->text('text');
            $table->string('team')->nullable()->comment('null = global; nome da equipe = só para essa equipe');
            $table->unsignedBigInteger('user_id')->nullable()->comment('null = para toda equipe; ID = só para esse usuário');
            $table->foreign('user_id')->references('id')->on('users')->nullOnDelete();
            // boolean() gera tinyint(1) no MySQL; default deve ser inteiro (0) para evitar problema de tipo
            $table->boolean('read')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
