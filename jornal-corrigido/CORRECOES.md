# Jornal IFNMG — Correções Aplicadas

## Erros encontrados e corrigidos

---

### Bug 1 — Conflito de rotas: `PATCH /notifications/read-all` (CRÍTICO)

**Arquivo:** `backend/routes/api.php`

**Problema:** A rota `PATCH /notifications/{id}/read` estava declarada ANTES de
`PATCH /notifications/read-all`. O Laravel processa rotas em ordem — ao receber
`PATCH /notifications/read-all`, o `{id}` capturava a string `"read-all"` e chamava
`markRead("read-all")`, que tentava buscar `Notification::findOrFail("read-all")` e
retornava **404**. A rota `markAllRead` nunca era alcançada.

**Correção:** Invertida a ordem — `read-all` declarada antes de `{id}/read`:

```php
// ✅ CORRETO — rota específica antes da rota com parâmetro
Route::patch('/notifications/read-all',  [NotificationController::class, 'markAllRead']);
Route::patch('/notifications/{id}/read', [NotificationController::class, 'markRead']);
```

---

### Bug 2 — Migration `notifications`: default do boolean (MÉDIO)

**Arquivo:** `backend/database/migrations/2024_01_01_000005_create_notifications_table.php`

**Problema:** `$table->boolean('read')->default(false)` — o PHP `false` passado ao
método `default()` pode ser serializado como string vazia em alguns drivers MySQL,
causando `SQLSTATE[22007]` ou comportamento inesperado ao comparar com `0`.

**Correção:** Trocado `false` por `0` (inteiro explícito):

```php
$table->boolean('read')->default(0); // ✅
```

---

### Bug 3 — Notificações duplicadas no `EventController@store` (MÉDIO)

**Arquivo:** `backend/app/Http/Controllers/Api/EventController.php`

**Problema:** Se o front-end enviar equipes repetidas no array `teams` (ex:
`["foto", "foto", "redacao"]`), o loop criava notificações duplicadas para a
mesma equipe.

**Correção:** Adicionado `array_unique()` antes do loop:

```php
$teams = array_unique($request->teams ?? []);
foreach ($teams as $team) { /* ... */ }
```

---

### Bug 4 — `setup.sh`: falha com senha MySQL vazia (MÉDIO)

**Arquivo:** `backend/setup.sh`

**Problema:** O comando `mysql -p"$DB_PASS"` com senha vazia gera o aviso
`mysql: [Warning] Using a password on the command line interface can be insecure.`
e em algumas versões retorna código de saída não-zero, abortando o `set -e`.

**Correção:** O argumento `-p` agora é omitido quando a senha está vazia:

```bash
if [ -z "$DB_PASS" ]; then
  MYSQL_PASS_ARG=""
else
  MYSQL_PASS_ARG="-p${DB_PASS}"
fi
mysql ... $MYSQL_PASS_ARG ...
```

---

### Bug 5 — `setup.bat`: banco de dados não era criado antes das migrations (MÉDIO)

**Arquivo:** `backend/setup.bat`

**Problema:** O script Windows chamava `php artisan migrate --force` sem antes
garantir que o banco existia. Se o banco `jornal_ifnmg` não existisse, as
migrations falhavam com erro de conexão.

**Correção:** Adicionado bloco `mysql ... CREATE DATABASE IF NOT EXISTS` antes das
migrations, com tratamento para senha vazia (equivalente ao fix do `setup.sh`).

---

## Novo arquivo: `banco_de_dados.sql`

Script SQL completo gerado com:
- Criação do banco `jornal_ifnmg`
- Todas as tabelas com chaves estrangeiras e índices corretos
- Dados iniciais (9 usuários, 4 eventos, 6 tarefas, 4 notificações)

**Uso rápido (alternativa ao setup automático):**
```bash
mysql -u root -p < banco_de_dados.sql
```

---

## Como rodar o projeto

```bash
# 1. Entrar na pasta do backend
cd backend

# 2. Executar o setup (Linux/Mac)
chmod +x setup.sh && ./setup.sh

# 3. Ou setup Windows (XAMPP)
setup.bat

# 4. Iniciar servidor
php artisan serve

# 5. Abrir o frontend
# Abra frontend/login.html no navegador
```

### Credenciais de exemplo

| E-mail                          | Senha      | Cargo      | Equipe     |
|---------------------------------|------------|------------|------------|
| ana@aluno.ifnmg.edu.br          | ana123     | Superadmin | Redação    |
| montanari@aluno.ifnmg.edu.br    | mont123    | Superadmin | Redação    |
| souza@aluno.ifnmg.edu.br        | prof123    | Professor  | Redação    |
| carlos@aluno.ifnmg.edu.br       | carlos123  | Líder      | Vídeo      |
| bia@aluno.ifnmg.edu.br          | bia123     | Líder      | Foto       |
| lucas@aluno.ifnmg.edu.br        | lucas123   | Membro     | Redação    |
