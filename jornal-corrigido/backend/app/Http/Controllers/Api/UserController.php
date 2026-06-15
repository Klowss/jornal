<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    /**
     * Lista usuários conforme hierarquia do solicitante.
     * superadmin/professor → todos
     * lider               → sua equipe
     * membro              → apenas si mesmo
     */
    public function index(Request $request)
    {
        $cu = $request->user();

        if (in_array($cu->hier, ['superadmin', 'professor'])) {
            $users = User::orderBy('name')->get();
        } elseif ($cu->hier === 'lider') {
            $users = User::where('team', $cu->team)->orderBy('name')->get();
        } else {
            $users = User::where('id', $cu->id)->get();
        }

        return response()->json(
            $users->map(fn($u) => $u->only(['id', 'name', 'email', 'team', 'hier', 'status']))
        );
    }

    /**
     * Cria novo usuário.
     * Apenas superadmin ou professor podem cadastrar novos membros.
     */
    public function store(Request $request)
    {
        $cu = $request->user();

        if (!in_array($cu->hier, ['superadmin', 'professor'])) {
            return response()->json(['message' => 'Sem permissão. Apenas coordenadores podem cadastrar membros.'], 403);
        }

        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'team'     => 'required|string|in:redacao,video,foto,midia,entrevista',
            'hier'     => 'required|in:superadmin,professor,lider,membro',
        ], [
            'email.unique'    => 'Este e-mail já está cadastrado.',
            'email.email'     => 'Informe um e-mail válido.',
            'password.min'    => 'A senha deve ter no mínimo 6 caracteres.',
            'hier.in'         => 'Hierarquia inválida.',
            'team.in'         => 'Equipe inválida.',
        ]);

        // Apenas superadmin pode criar outro superadmin
        if ($request->hier === 'superadmin' && $cu->hier !== 'superadmin') {
            return response()->json(['message' => 'Apenas superadmin pode criar outro superadmin.'], 403);
        }

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
            'team'     => $request->team,
            'hier'     => $request->hier,
            'status'   => 'active',
        ]);

        // Notificação para todos os admins
        Notification::create([
            'title'   => 'Novo membro cadastrado',
            'text'    => "{$cu->name} cadastrou {$user->name} na equipe de {$user->team}.",
            'team'    => null,
            'user_id' => null,
            'read'    => false,
        ]);

        return response()->json(
            $user->only(['id', 'name', 'email', 'team', 'hier', 'status']),
            201
        );
    }

    /**
     * Exibe um usuário específico.
     */
    public function show(Request $request, $id)
    {
        $cu   = $request->user();
        $user = User::findOrFail($id);

        // Membro só vê a si mesmo; líder vê sua equipe; admin vê todos
        if ($cu->id != $id && !$cu->isAdmin() && !($cu->hier === 'lider' && $cu->team === $user->team)) {
            return response()->json(['message' => 'Sem permissão.'], 403);
        }

        return response()->json($user->only(['id', 'name', 'email', 'team', 'hier', 'status']));
    }

    /**
     * Atualiza usuário.
     * Admin pode atualizar qualquer campo de qualquer usuário.
     * Usuário pode atualizar apenas sua própria senha.
     */
    public function update(Request $request, $id)
    {
        $cu   = $request->user();
        $user = User::findOrFail($id);

        $isSelf  = $cu->id == $id;
        $isAdmin = $cu->isAdmin();

        if (!$isSelf && !$isAdmin) {
            return response()->json(['message' => 'Sem permissão.'], 403);
        }

        $data = [];

        if ($isAdmin) {
            if ($request->filled('name'))   $data['name']   = $request->name;
            if ($request->filled('email')) {
                $request->validate(['email' => "required|email|unique:users,email,{$id}"]);
                $data['email'] = $request->email;
            }
            if ($request->filled('team'))   $data['team']   = $request->team;
            if ($request->filled('hier')) {
                // Apenas superadmin pode alterar hierarquia para superadmin
                if ($request->hier === 'superadmin' && $cu->hier !== 'superadmin') {
                    return response()->json(['message' => 'Apenas superadmin pode conceder esse cargo.'], 403);
                }
                $data['hier'] = $request->hier;
            }
            if ($request->filled('status')) $data['status'] = $request->status;
        }

        if ($request->filled('password')) {
            $request->validate(['password' => 'required|string|min:6']);
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return response()->json(
            $user->fresh()->only(['id', 'name', 'email', 'team', 'hier', 'status'])
        );
    }

    /**
     * Remove usuário (apenas superadmin).
     */
    public function destroy(Request $request, $id)
    {
        if ($request->user()->hier !== 'superadmin') {
            return response()->json(['message' => 'Sem permissão. Apenas superadmin pode remover membros.'], 403);
        }

        if ($request->user()->id == $id) {
            return response()->json(['message' => 'Você não pode excluir sua própria conta.'], 422);
        }

        $user = User::findOrFail($id);
        $name = $user->name;
        $user->delete();

        return response()->json(['message' => "Usuário {$name} removido com sucesso."]);
    }
}
