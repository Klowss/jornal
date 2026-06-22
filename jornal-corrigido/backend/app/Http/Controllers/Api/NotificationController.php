<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * Lista notificações do usuário atual.
     * Retorna: notificações globais (team = null), da sua equipe, ou dirigidas a ele.
     */
    public function index(Request $request)
    {
        $cu = $request->user();

        $notifs = Notification::where(function ($q) use ($cu) {
            $q->whereNull('team')
              ->orWhere('team', $cu->team)
              ->orWhere('user_id', $cu->id);
        })
        ->orderByDesc('created_at')
        ->limit(50)
        ->get();

        return response()->json($notifs);
    }

    /**
     * Marca uma notificação como lida.
     */
    public function markRead(Request $request, $id)
    {
        $notif = Notification::findOrFail($id);

        $notif->update(['read' => $request->boolean('read', true)]);
        return response()->json($notif);
    }

    /**
     * Marca todas as notificações do usuário como lidas.
     */
    public function markAllRead(Request $request)
    {
        $cu = $request->user();

        Notification::where(function ($q) use ($cu) {
            $q->whereNull('team')
              ->orWhere('team', $cu->team)
              ->orWhere('user_id', $cu->id);
        })
        ->where('read', false)
        ->update(['read' => true]);

        return response()->json(['message' => 'Todas as notificações marcadas como lidas.']);
    }

    /**
     * Cria notificação manual (apenas admin).
     */
    public function markAllUnread(Request $request)
    {
        $cu = $request->user();

        Notification::where(function ($q) use ($cu) {
            $q->whereNull('team')
              ->orWhere('team', $cu->team)
              ->orWhere('user_id', $cu->id);
        })
        ->where('read', true)
        ->update(['read' => false]);

        return response()->json(['message' => 'Notificacoes lidas foram desmarcadas.']);
    }

    public function store(Request $request)
    {
        if (!$request->user()->isAdmin()) {
            return response()->json(['message' => 'Sem permissão.'], 403);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'text'  => 'required|string',
            'team'  => 'nullable|string',
        ]);

        $notif = Notification::create([
            'title'   => $request->title,
            'text'    => $request->text,
            'team'    => $request->team,
            'user_id' => $request->user_id ?? null,
            'read'    => false,
        ]);

        return response()->json($notif, 201);
    }
}
