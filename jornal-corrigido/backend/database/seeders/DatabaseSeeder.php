<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Event;
use App\Models\Task;
use App\Models\Notification;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (User::where('email', 'ana@aluno.ifnmg.edu.br')->exists()) {
            $this->command?->info('Banco ja possui dados iniciais. Seeders ignorados para evitar duplicidade.');
            return;
        }
// ─── Usuários ────────────────────────────────────────────────
        $ana = User::create([
            'name'     => 'Ana',
            'email'    => 'ana@aluno.ifnmg.edu.br',
            'password' => Hash::make('ana123'),
            'team'     => 'redacao',
            'hier'     => 'superadmin',
            'status'   => 'active',
        ]);

        $montanari = User::create([
            'name'     => 'Montanari',
            'email'    => 'montanari@aluno.ifnmg.edu.br',
            'password' => Hash::make('mont123'),
            'team'     => 'redacao',
            'hier'     => 'superadmin',
            'status'   => 'active',
        ]);

        $souza = User::create([
            'name'     => 'Prof. Souza',
            'email'    => 'souza@aluno.ifnmg.edu.br',
            'password' => Hash::make('prof123'),
            'team'     => 'redacao',
            'hier'     => 'professor',
            'status'   => 'active',
        ]);

        $carlos = User::create([
            'name'     => 'Carlos Lima',
            'email'    => 'carlos@aluno.ifnmg.edu.br',
            'password' => Hash::make('carlos123'),
            'team'     => 'video',
            'hier'     => 'lider',
            'status'   => 'active',
        ]);

        $bia = User::create([
            'name'     => 'Bia Neves',
            'email'    => 'bia@aluno.ifnmg.edu.br',
            'password' => Hash::make('bia123'),
            'team'     => 'foto',
            'hier'     => 'lider',
            'status'   => 'active',
        ]);

        $lucas = User::create([
            'name'     => 'Lucas Mota',
            'email'    => 'lucas@aluno.ifnmg.edu.br',
            'password' => Hash::make('lucas123'),
            'team'     => 'redacao',
            'hier'     => 'membro',
            'status'   => 'active',
        ]);

        $fer = User::create([
            'name'     => 'Fer Reis',
            'email'    => 'fer@aluno.ifnmg.edu.br',
            'password' => Hash::make('fer123'),
            'team'     => 'midia',
            'hier'     => 'membro',
            'status'   => 'active',
        ]);

        $pedro = User::create([
            'name'     => 'Pedro Silva',
            'email'    => 'pedro@aluno.ifnmg.edu.br',
            'password' => Hash::make('pedro123'),
            'team'     => 'entrevista',
            'hier'     => 'membro',
            'status'   => 'active',
        ]);

        $julia = User::create([
            'name'     => 'Julia Castro',
            'email'    => 'julia@aluno.ifnmg.edu.br',
            'password' => Hash::make('julia123'),
            'team'     => 'foto',
            'hier'     => 'membro',
            'status'   => 'active',
        ]);

        // ─── Eventos ─────────────────────────────────────────────────
        Event::insert([
            [
                'title'      => 'Feira de Ciências',
                'date'       => '2026-07-15',
                'desc'       => 'Cobertura das apresentações no pátio central.',
                'teams'      => json_encode(['foto', 'redacao', 'video']),
                'created_by' => $souza->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title'      => 'Palestra sobre IA',
                'date'       => '2026-07-22',
                'desc'       => 'Gravar palestra do Prof. Alves — Bloco B.',
                'teams'      => json_encode(['video', 'entrevista']),
                'created_by' => $souza->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title'      => 'Reunião de Pauta',
                'date'       => '2026-07-08',
                'desc'       => 'Sala 12, 14h. Definir pautas do mês.',
                'teams'      => json_encode(['redacao']),
                'created_by' => $ana->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title'      => 'Visita Técnica',
                'date'       => '2026-07-29',
                'desc'       => 'Cobertura da visita ao campus Almenara.',
                'teams'      => json_encode(['foto', 'midia']),
                'created_by' => $souza->id,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // ─── Tarefas ─────────────────────────────────────────────────
        Task::insert([
            [
                'title'          => 'Editar teaser Feira',
                'desc'           => 'Vídeo de 30s para o Instagram.',
                'team'           => 'video',
                'status'         => 'todo',
                'priority'       => 'high',
                'created_by'     => $carlos->id,
                'assigned_to'    => $carlos->name,
                'assigned_to_id' => $carlos->id,
                'due_date'       => '2026-07-10',
                'created_at'     => now(),
                'updated_at'     => now(),
            ],
            [
                'title'          => 'Agendar posts semana',
                'desc'           => 'Cronograma semanal de publicações.',
                'team'           => 'midia',
                'status'         => 'doing',
                'priority'       => 'medium',
                'created_by'     => $souza->id,
                'assigned_to'    => $fer->name,
                'assigned_to_id' => $fer->id,
                'due_date'       => null,
                'created_at'     => now(),
                'updated_at'     => now(),
            ],
            [
                'title'          => 'Artigo sobre gincana',
                'desc'           => 'Texto de 500 palavras para o site.',
                'team'           => 'redacao',
                'status'         => 'done',
                'priority'       => 'low',
                'created_by'     => $souza->id,
                'assigned_to'    => $lucas->name,
                'assigned_to_id' => $lucas->id,
                'due_date'       => null,
                'created_at'     => now(),
                'updated_at'     => now(),
            ],
            [
                'title'          => 'Fotos do laboratório',
                'desc'           => 'Registro das aulas práticas de química.',
                'team'           => 'foto',
                'status'         => 'todo',
                'priority'       => 'medium',
                'created_by'     => $bia->id,
                'assigned_to'    => $julia->name,
                'assigned_to_id' => $julia->id,
                'due_date'       => '2026-07-12',
                'created_at'     => now(),
                'updated_at'     => now(),
            ],
            [
                'title'          => 'Entrevista c/ diretora',
                'desc'           => 'Pauta: projetos para o 2º semestre.',
                'team'           => 'entrevista',
                'status'         => 'todo',
                'priority'       => 'high',
                'created_by'     => $souza->id,
                'assigned_to'    => $pedro->name,
                'assigned_to_id' => $pedro->id,
                'due_date'       => '2026-07-15',
                'created_at'     => now(),
                'updated_at'     => now(),
            ],
            [
                'title'          => 'Roteiro ep. 3',
                'desc'           => 'Roteiro do terceiro episódio do podcast.',
                'team'           => 'redacao',
                'status'         => 'doing',
                'priority'       => 'medium',
                'created_by'     => $lucas->id,
                'assigned_to'    => $lucas->name,
                'assigned_to_id' => $lucas->id,
                'due_date'       => null,
                'created_at'     => now(),
                'updated_at'     => now(),
            ],
        ]);

        // ─── Notificações ────────────────────────────────────────────
        Notification::insert([
            [
                'title'      => 'Bem-vindos ao sistema!',
                'text'       => 'O portal do Jornal IFNMG foi lançado. Bem-vindos à equipe!',
                'team'       => null,
                'user_id'    => null,
                'read'       => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title'      => 'Novo evento criado',
                'text'       => '"Feira de Ciências" foi adicionado para 15/07/2026.',
                'team'       => 'redacao',
                'user_id'    => null,
                'read'       => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title'      => 'Nova demanda atribuída',
                'text'       => 'Você foi designado para: "Roteiro ep. 3" pela equipe de redacao.',
                'team'       => 'redacao',
                'user_id'    => $lucas->id,
                'read'       => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title'      => 'Tarefa concluída',
                'text'       => '"Artigo sobre gincana" foi marcado como concluído.',
                'team'       => 'redacao',
                'user_id'    => null,
                'read'       => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
