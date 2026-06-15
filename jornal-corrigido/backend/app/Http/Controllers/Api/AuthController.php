<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Login — retorna token Bearer + dados do usuário.
     */
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'E-mail ou senha incorretos.'], 401);
        }

        if ($user->status === 'suspended') {
            return response()->json(['message' => 'Acesso suspenso. Contate a coordenação.'], 403);
        }

        if ($user->status === 'pending') {
            return response()->json(['message' => 'Cadastro ainda não aprovado. Aguarde a coordenação.'], 403);
        }

        // Revoga tokens anteriores e gera novo
        $user->tokens()->delete();
        $token = $user->createToken('jn-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user'  => $user->only(['id', 'name', 'email', 'team', 'hier', 'status']),
        ]);
    }

    /**
     * Logout — revoga token atual.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logout realizado com sucesso.']);
    }

    /**
     * Retorna dados do usuário autenticado.
     */
    public function me(Request $request)
    {
        return response()->json(
            $request->user()->only(['id', 'name', 'email', 'team', 'hier', 'status'])
        );
    }

    /**
     * Atualiza a própria senha.
     */
    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required|string',
            'new_password'     => 'required|string|min:6|confirmed',
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Senha atual incorreta.'], 422);
        }

        $user->update(['password' => Hash::make($request->new_password)]);

        return response()->json(['message' => 'Senha atualizada com sucesso.']);
    }
}
