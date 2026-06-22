<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\NotificationController;

// ── Preflight CORS ────────────────────────────────────
Route::options('/{any}', function () {
    return response()->json('', 200);
})->where('any', '.*');

// ── Rotas públicas ────────────────────────────────────
Route::get('/', function () {
    return response()->json([
        'message' => 'API Jornal IFNMG ativa.',
        'login' => url('/login'),
    ]);
});

Route::post('/auth/login', [AuthController::class, 'login']);

// ── Rotas protegidas (token Bearer via Sanctum) ───────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout',          [AuthController::class, 'logout']);
    Route::get('/auth/me',               [AuthController::class, 'me']);
    Route::post('/auth/update-password', [AuthController::class, 'updatePassword']);

    // Usuários
    Route::get('/users',         [UserController::class, 'index']);
    Route::post('/users',        [UserController::class, 'store']);
    Route::get('/users/{id}',    [UserController::class, 'show']);
    Route::put('/users/{id}',    [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);

    // Eventos
    Route::get('/events',         [EventController::class, 'index']);
    Route::post('/events',        [EventController::class, 'store']);
    Route::get('/events/{id}',    [EventController::class, 'show']);
    Route::put('/events/{id}',    [EventController::class, 'update']);
    Route::delete('/events/{id}', [EventController::class, 'destroy']);

    // Tarefas / Demandas
    Route::get('/tasks',          [TaskController::class, 'index']);
    Route::post('/tasks',         [TaskController::class, 'store']);
    Route::get('/tasks/{id}',     [TaskController::class, 'show']);
    Route::put('/tasks/{id}',     [TaskController::class, 'update']);
    Route::patch('/tasks/{id}',   [TaskController::class, 'move']);
    Route::delete('/tasks/{id}',  [TaskController::class, 'destroy']);

    // Notificações
    // ATENÇÃO: read-all deve vir ANTES de {id}/read para evitar conflito de rota
    Route::get('/notifications',               [NotificationController::class, 'index']);
    Route::post('/notifications',              [NotificationController::class, 'store']);
    Route::patch('/notifications/read-all',    [NotificationController::class, 'markAllRead']);
    Route::patch('/notifications/unread-all',  [NotificationController::class, 'markAllUnread']);
    Route::patch('/notifications/{id}/read',   [NotificationController::class, 'markRead']);
});
