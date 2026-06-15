# Jornal IFNMG — Portal da Equipe

Sistema web completo para gerenciamento da equipe do Jornal IFNMG, com autenticação real via banco de dados MySQL, controle de cargos e hierarquia, gerenciamento de tarefas e eventos.

---

## Tecnologias

| Camada     | Tecnologia                         |
|------------|------------------------------------|
| Backend    | **Laravel 11** (PHP 8.2+)          |
| Auth       | **Laravel Sanctum** (token Bearer) |
| Banco      | **MySQL 8+**                       |
| Frontend   | HTML + Bootstrap 5 + JS puro       |

---

## Estrutura do Projeto

```
jornal-ifnmg-laravel/
├── backend/                    ← Laravel 11 API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── UserController.php
│   │   │   │   ├── TaskController.php
│   │   │   │   ├── EventController.php
│   │   │   │   └── NotificationController.php
│   │   │   └── Middleware/Cors.php
│   │   └── Models/
│   │       ├── User.php
│   │       ├── Task.php
│   │       ├── Event.php
│   │       └── Notification.php
│   ├── database/
│   │   ├── migrations/         ← Estrutura das tabelas MySQL
│   │   └── seeders/            ← Dados iniciais de exemplo
│   ├── routes/api.php          ← Todas as rotas da API REST
│   ├── .env.example
│   ├── composer.json
│   └── setup.sh                ← Script de instalação automática
└── frontend/                   ← Interface HTML/JS
    ├── index.html              ← App principal
    ├── login.html              ← Tela de login
    ├── css/
    └── js/
        ├── api.js              ← Cliente HTTP para o backend
        ├── app.js              ← Inicialização e carregamento de dados
        ├── auth.js             ← Gerenciamento de sessão
        ├── config.js           ← Equipes e constantes
        ├── admin.js            ← Painel de administração
        ├── tasks.js            ← Kanban de demandas
        ├── modals.js           ← Criação de eventos e tarefas
        ├── notifications.js    ← Notificações
        └── ...
```

---

## Instalação

### Pré-requisitos

- PHP 8.2 ou superior
- Composer
- MySQL 8.0 ou superior
- Servidor web (Apache/Nginx) ou o servidor embutido do Laravel

### Passo a passo

**1. Instale o backend com o script automático:**

```bash
cd backend
chmod +x setup.sh
./setup.sh
```

O script vai:
- Instalar as dependências via Composer
- Criar o arquivo `.env` com sua configuração MySQL
- Gerar a `APP_KEY`
- Criar o banco de dados
- Rodar as migrations (criar as tabelas)
- Popular o banco com dados de exemplo (seed)

**2. Inicie o servidor backend:**

```bash
cd backend
php artisan serve
```

O backend estará disponível em `http://localhost:8000`.

**3. Abra o frontend:**

Abra o arquivo `frontend/login.html` diretamente no navegador, ou sirva a pasta `frontend/` via servidor HTTP simples:

```bash
# Python (alternativa)
cd frontend
python3 -m http.server 3000
# Acesse: http://localhost:3000/login.html
```

> **Importante:** Se o frontend estiver em uma origem diferente da porta 8000, o CORS já está configurado para aceitar qualquer origem (`*`) em desenvolvimento.

---

## Configuração Manual do `.env`

Se preferir não usar o `setup.sh`, edite `backend/.env`:

```env
APP_NAME="Jornal IFNMG"
APP_KEY=        # gerado pelo artisan key:generate
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=jornal_ifnmg
DB_USERNAME=root
DB_PASSWORD=sua_senha
```

Depois rode:

```bash
php artisan key:generate
php artisan migrate
php artisan db:seed
```

---

## Banco de Dados — Tabelas

### `users`
| Campo    | Tipo                                         | Descrição              |
|----------|----------------------------------------------|------------------------|
| id       | BIGINT PK                                    |                        |
| name     | VARCHAR(255)                                 | Nome completo          |
| email    | VARCHAR(255) UNIQUE                          | E-mail institucional   |
| password | VARCHAR(255)                                 | Bcrypt hash            |
| team     | VARCHAR(255)                                 | redacao/video/foto/... |
| hier     | ENUM superadmin/professor/lider/membro       | Hierarquia             |
| status   | ENUM active/suspended/pending                | Status da conta        |

### `tasks`
| Campo          | Tipo                      | Descrição             |
|----------------|---------------------------|-----------------------|
| id             | BIGINT PK                 |                       |
| title          | VARCHAR(255)              | Título da demanda     |
| desc           | TEXT                      | Descrição             |
| team           | VARCHAR(255)              | Equipe responsável    |
| status         | ENUM todo/doing/done      | Status kanban         |
| priority       | ENUM low/medium/high      | Prioridade            |
| due_date       | DATE nullable             | Prazo                 |
| created_by     | FK → users.id             | Quem criou            |
| assigned_to_id | FK → users.id             | Responsável (ID)      |
| assigned_to    | VARCHAR(255)              | Responsável (nome cache) |

### `events`
| Campo      | Tipo          | Descrição                    |
|------------|---------------|------------------------------|
| id         | BIGINT PK     |                              |
| title      | VARCHAR(255)  | Nome do evento               |
| date       | DATE          | Data                         |
| desc       | TEXT          | Descrição                    |
| teams      | JSON          | Array de equipes envolvidas  |
| created_by | FK → users.id | Quem criou                   |

### `notifications`
| Campo   | Tipo          | Descrição                          |
|---------|---------------|------------------------------------|
| id      | BIGINT PK     |                                    |
| title   | VARCHAR(255)  | Título                             |
| text    | TEXT          | Conteúdo                           |
| team    | VARCHAR NULL  | null=global, "redacao"=só equipe   |
| user_id | FK NULL       | null=equipe toda, ID=usuário específico |
| read    | BOOLEAN       | Lida ou não                        |

---

## Hierarquias e Permissões

| Ação                         | superadmin | professor | lider | membro |
|------------------------------|:---:|:---:|:---:|:---:|
| Cadastrar novo membro        | ✅  | ✅  | ❌  | ❌  |
| Editar cargo/equipe/status   | ✅  | ✅  | ❌  | ❌  |
| Excluir conta                | ✅  | ❌  | ❌  | ❌  |
| Criar tarefa                 | ✅  | ✅  | ✅  | ❌  |
| Excluir tarefa               | ✅  | ✅  | ❌  | ❌  |
| Mover tarefa (kanban)        | ✅  | ✅  | ✅  | ✅* |
| Criar evento                 | ✅  | ✅  | ✅  | ❌  |
| Excluir evento               | ✅  | ✅  | ❌  | ❌  |
| Ver todas as tarefas         | ✅  | ✅  | ✅* | ❌  |
| Ver todas as equipes         | ✅  | ✅  | ❌  | ❌  |

*lider vê apenas sua equipe; membro move apenas suas próprias tarefas

---

## API REST — Endpoints

Base URL: `http://localhost:8000/api`

### Autenticação
| Método | Rota                    | Descrição              |
|--------|-------------------------|------------------------|
| POST   | `/auth/login`           | Login (retorna token)  |
| POST   | `/auth/logout`          | Logout (revoga token)  |
| GET    | `/auth/me`              | Dados do usuário atual |
| POST   | `/auth/update-password` | Alterar senha          |

### Usuários (requer token)
| Método | Rota            | Permissão   |
|--------|-----------------|-------------|
| GET    | `/users`        | Todos        |
| POST   | `/users`        | Admin        |
| GET    | `/users/{id}`   | Admin/Self   |
| PUT    | `/users/{id}`   | Admin/Self   |
| DELETE | `/users/{id}`   | Superadmin   |

### Tarefas (requer token)
| Método | Rota           | Descrição                   |
|--------|----------------|-----------------------------|
| GET    | `/tasks`       | Lista (filtrado por hierarquia) |
| POST   | `/tasks`       | Criar (admin/lider)          |
| PATCH  | `/tasks/{id}`  | Mover status (kanban)        |
| PUT    | `/tasks/{id}`  | Editar (admin/lider)         |
| DELETE | `/tasks/{id}`  | Remover (admin)              |

### Eventos (requer token)
| Método | Rota            | Descrição               |
|--------|-----------------|-------------------------|
| GET    | `/events`       | Lista eventos           |
| POST   | `/events`       | Criar (admin/lider)     |
| PUT    | `/events/{id}`  | Editar (admin)          |
| DELETE | `/events/{id}`  | Remover (admin)         |

### Notificações (requer token)
| Método | Rota                          | Descrição             |
|--------|-------------------------------|-----------------------|
| GET    | `/notifications`              | Lista notificações    |
| PATCH  | `/notifications/{id}/read`    | Marcar como lida      |
| PATCH  | `/notifications/read-all`     | Marcar todas como lidas |

---

## Contas de Exemplo (após seed)

| Email                            | Senha      | Cargo      | Equipe     |
|----------------------------------|------------|------------|------------|
| ana@aluno.ifnmg.edu.br           | ana123     | Superadmin | Redação    |
| montanari@aluno.ifnmg.edu.br     | mont123    | Superadmin | Redação    |
| souza@aluno.ifnmg.edu.br         | prof123    | Professor  | Redação    |
| carlos@aluno.ifnmg.edu.br        | carlos123  | Líder      | Vídeo      |
| bia@aluno.ifnmg.edu.br           | bia123     | Líder      | Foto       |
| lucas@aluno.ifnmg.edu.br         | lucas123   | Membro     | Redação    |
| fer@aluno.ifnmg.edu.br           | fer123     | Membro     | Mídia      |
| pedro@aluno.ifnmg.edu.br         | pedro123   | Membro     | Entrevista |
| julia@aluno.ifnmg.edu.br         | julia123   | Membro     | Foto       |

---

## Deploy em Produção

1. Configure um servidor web (Nginx/Apache) apontando para `backend/public/`
2. Altere `APP_ENV=production` e `APP_DEBUG=false` no `.env`
3. Rode `php artisan config:cache` e `php artisan route:cache`
4. Configure HTTPS
5. No frontend, atualize `API_BASE` em `js/api.js` e em `login.html` para a URL de produção
