<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Notification;
use Illuminate\Http\Request;
use Carbon\Carbon;

class EventController extends Controller
{
    /**
     * Lista eventos.
     * membro → apenas eventos da sua equipe
     * outros → todos
     */
    public function index(Request $request)
    {
        $cu = $request->user();

        if ($cu->hier === 'membro') {
            $events = Event::whereJsonContains('teams', $cu->team)
                           ->orderBy('date')
                           ->get();
        } else {
            $events = Event::orderBy('date')->get();
        }

        return response()->json($events);
    }

    /**
     * Cria novo evento (superadmin, professor ou lider).
     */
    public function store(Request $request)
    {
        $cu = $request->user();

        if (!$cu->canManage()) {
            return response()->json(['message' => 'Sem permissão para criar eventos.'], 403);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'date'  => 'required|date',
            'teams' => 'nullable|array',
            'teams.*' => 'string|in:redacao,video,foto,midia,entrevista',
            'desc'  => 'nullable|string|max:1000',
        ], [
            'title.required' => 'O título do evento é obrigatório.',
            'date.required'  => 'A data do evento é obrigatória.',
            'date.date'      => 'Data inválida.',
        ]);

        $event = Event::create([
            'title'      => $request->title,
            'date'       => $request->date,
            'desc'       => $request->desc ?? '',
            'teams'      => $request->teams ?? [],
            'created_by' => $cu->id,
        ]);

        // Notifica equipes envolvidas (array_unique evita notificações duplicadas)
        $teams = array_unique($request->teams ?? []);
        foreach ($teams as $team) {
            Notification::create([
                'title'   => 'Novo evento criado',
                'text'    => "\"{$event->title}\" foi adicionado para " . Carbon::parse($event->date)->format('d/m/Y') . ".",
                'team'    => $team,
                'user_id' => null,
                'read'    => false,
            ]);
        }

        return response()->json($event, 201);
    }

    /**
     * Exibe um evento.
     */
    public function show(Request $request, $id)
    {
        $event = Event::findOrFail($id);
        return response()->json($event);
    }

    /**
     * Atualiza evento (superadmin ou professor).
     */
    public function update(Request $request, $id)
    {
        $cu    = $request->user();
        $event = Event::findOrFail($id);

        if (!$cu->isAdmin()) {
            return response()->json(['message' => 'Sem permissão para editar eventos.'], 403);
        }

        $data = [];
        if ($request->filled('title')) $data['title'] = $request->title;
        if ($request->filled('date'))  $data['date']  = $request->date;
        if ($request->filled('desc'))  $data['desc']  = $request->desc;
        if ($request->has('teams'))    $data['teams'] = $request->teams ?? [];

        $event->update($data);
        return response()->json($event->fresh());
    }

    /**
     * Remove evento (superadmin ou professor).
     */
    public function destroy(Request $request, $id)
    {
        $cu = $request->user();

        if (!$cu->isAdmin()) {
            return response()->json(['message' => 'Sem permissão para remover eventos.'], 403);
        }

        $event = Event::findOrFail($id);
        $title = $event->title;
        $event->delete();

        return response()->json(['message' => "Evento \"{$title}\" removido com sucesso."]);
    }
}
