<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Lista tarefas conforme hierarquia.
     * superadmin/professor → todas
     * lider               → tarefas da sua equipe
     * membro              → apenas tarefas atribuídas a ele
     */
    public function index(Request $request)
    {
        $cu = $request->user();

        if (in_array($cu->hier, ['superadmin', 'professor'])) {
            $tasks = Task::with(['assignee'])->orderByDesc('created_at')->get();
        } elseif ($cu->hier === 'lider') {
            $tasks = Task::where('team', $cu->team)
                         ->with(['assignee'])
                         ->orderByDesc('created_at')
                         ->get();
        } else {
            // membro vê tarefas atribuídas ao seu ID
            $tasks = Task::where('assigned_to_id', $cu->id)
                         ->with(['assignee'])
                         ->orderByDesc('created_at')
                         ->get();
        }

        return response()->json($tasks);
    }

    /**
     * Cria nova tarefa (superadmin, professor ou lider).
     */
    public function store(Request $request)
    {
        $cu = $request->user();

        if (!$cu->canManage()) {
            return response()->json(['message' => 'Sem permissão para criar tarefas.'], 403);
        }

        $request->validate([
            'title'          => 'required|string|max:255',
            'team'           => 'required|string|in:redacao,video,foto,midia,entrevista',
            'assigned_to_id' => 'required|exists:users,id',
            'desc'           => 'nullable|string|max:1000',
            'priority'       => 'nullable|in:low,medium,high',
            'due_date'       => 'nullable|date',
        ], [
            'assigned_to_id.exists' => 'Membro não encontrado.',
            'team.in'               => 'Equipe inválida.',
        ]);

        $assignee = User::findOrFail($request->assigned_to_id);

        $task = Task::create([
            'title'          => $request->title,
            'desc'           => $request->desc ?? '',
            'team'           => $request->team,
            'status'         => 'todo',
            'created_by'     => $cu->id,
            'assigned_to'    => $assignee->name,
            'assigned_to_id' => $assignee->id,
            'priority'       => $request->priority ?? 'medium',
            'due_date'       => $request->due_date,
        ]);

        // Notifica o membro atribuído
        Notification::create([
            'title'   => 'Nova demanda atribuída',
            'text'    => "Você foi designado para: \"{$task->title}\" pela equipe de {$task->team}.",
            'team'    => $request->team,
            'user_id' => $assignee->id,
            'read'    => false,
        ]);

        return response()->json($task->load('assignee'), 201);
    }

    /**
     * Exibe detalhes de uma tarefa.
     */
    public function show(Request $request, $id)
    {
        $cu   = $request->user();
        $task = Task::with(['assignee'])->findOrFail($id);

        // Membro só vê se a tarefa for dele
        if ($cu->hier === 'membro' && $task->assigned_to_id != $cu->id) {
            return response()->json(['message' => 'Sem permissão.'], 403);
        }

        return response()->json($task);
    }

    /**
     * Atualiza status (kanban move).
     * Qualquer membro pode mover suas próprias tarefas; lider move as da equipe; admin move todas.
     */
    public function move(Request $request, $id)
    {
        $cu   = $request->user();
        $task = Task::findOrFail($id);

        $request->validate(['status' => 'required|in:todo,doing,done']);

        // Verifica permissão
        if ($cu->hier === 'membro' && $task->assigned_to_id != $cu->id) {
            return response()->json(['message' => 'Sem permissão para mover esta tarefa.'], 403);
        }
        if ($cu->hier === 'lider' && $task->team !== $cu->team) {
            return response()->json(['message' => 'Sem permissão para mover tarefas de outra equipe.'], 403);
        }

        $oldStatus = $task->status;
        $task->update(['status' => $request->status]);

        // Notifica se concluída
        if ($request->status === 'done' && $oldStatus !== 'done') {
            Notification::create([
                'title'   => 'Tarefa concluída',
                'text'    => "\"{$task->title}\" foi marcada como concluída por {$cu->name}.",
                'team'    => $task->team,
                'user_id' => null,
                'read'    => false,
            ]);
        }

        return response()->json($task);
    }

    /**
     * Atualiza dados da tarefa (superadmin, professor ou lider da equipe).
     */
    public function update(Request $request, $id)
    {
        $cu   = $request->user();
        $task = Task::findOrFail($id);

        if (!$cu->canManage()) {
            return response()->json(['message' => 'Sem permissão.'], 403);
        }
        if ($cu->hier === 'lider' && $task->team !== $cu->team) {
            return response()->json(['message' => 'Sem permissão para editar tarefas de outra equipe.'], 403);
        }

        $data = [];
        if ($request->filled('title'))          $data['title']          = $request->title;
        if ($request->filled('desc'))           $data['desc']           = $request->desc;
        if ($request->filled('priority'))       $data['priority']       = $request->priority;
        if ($request->filled('due_date'))       $data['due_date']       = $request->due_date;
        if ($request->filled('assigned_to_id')) {
            $assignee = User::findOrFail($request->assigned_to_id);
            $data['assigned_to']    = $assignee->name;
            $data['assigned_to_id'] = $assignee->id;
        }

        $task->update($data);
        return response()->json($task->fresh()->load('assignee'));
    }

    /**
     * Remove tarefa (superadmin ou professor).
     */
    public function destroy(Request $request, $id)
    {
        $cu = $request->user();

        if (!$cu->isAdmin()) {
            return response()->json(['message' => 'Sem permissão para remover tarefas.'], 403);
        }

        $task = Task::findOrFail($id);
        $title = $task->title;
        $task->delete();

        return response()->json(['message' => "Tarefa \"{$title}\" removida com sucesso."]);
    }
}
