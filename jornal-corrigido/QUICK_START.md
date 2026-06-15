# Guia Rápido de Inicialização

## ⚡ Passo a Passo Rápido (5 minutos)

### 1️⃣ Backend — Setup Automático

#### Linux/Mac:
```bash
cd backend
chmod +x setup.sh
./setup.sh
```

#### Windows:
```cmd
cd backend
setup.bat
```

O script vai:
- ✅ Instalar dependências PHP
- ✅ Gerar configurações
- ✅ Criar/migrar banco de dados
- ✅ Importar dados de exemplo

### 2️⃣ Iniciar o Backend

```bash
cd backend
php artisan serve
```

Seu backend estará em: **http://localhost:8000**

### 3️⃣ Abrir o Frontend

Abra no navegador:
```
../frontend/login.html
```

Ou via servidor local:
```bash
cd frontend
python3 -m http.server 3000
```
Depois acesse: **http://localhost:3000/login.html**

### 4️⃣ Login de Teste

| Email | Senha | Cargo |
|-------|-------|-------|
| ana@aluno.ifnmg.edu.br | ana123 | **Superadmin** |
| souza@aluno.ifnmg.edu.br | prof123 | **Professor** |
| carlos@aluno.ifnmg.edu.br | carlos123 | **Líder (Vídeo)** |
| lucas@aluno.ifnmg.edu.br | lucas123 | **Membro (Redação)** |

---

## 🏗️ Estrutura do Projeto

```
├── backend/              ← API Laravel 11 + MySQL
│   ├── app/Models/       ← User, Task, Event, Notification
│   ├── app/Http/Controllers/Api/  ← Controladores da API
│   ├── database/         ← Migrations e Seeds
│   ├── .env.example      ← Copiar para .env e preencher
│   ├── setup.sh          ← Script de instalação (Linux/Mac)
│   └── setup.bat         ← Script de instalação (Windows)
│
└── frontend/             ← Interface HTML + Bootstrap + JS puro
    ├── login.html        ← Tela de login
    ├── index.html        ← Aplicação principal
    ├── js/
    │   ├── api.js        ← Cliente HTTP para backend
    │   ├── auth.js       ← Gerenciamento de sessão
    │   ├── app.js        ← Inicialização do app
    │   ├── admin.js      ← Painel administrativo
    │   ├── tasks.js      ← Kanban de demandas
    │   └── ...
    └── css/              ← Estilos Bootstrap customizado
```

---

## 🔧 Requisitos

- **PHP 8.2+**
- **Composer**
- **MySQL 8.0+**
- **Navegador moderno** (Chrome, Firefox, Safari, Edge)

---

## 📁 Configuração Manual (se setup falhar)

### 1. Instale dependências:
```bash
cd backend
composer install
```

### 2. Configure `.env`:
```bash
cp .env.example .env
```

Edite com suas credenciais MySQL:
```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=jornal_ifnmg
DB_USERNAME=root
DB_PASSWORD=sua_senha
```

### 3. Prepare o banco:
```bash
php artisan key:generate
php artisan migrate
php artisan db:seed
```

### 4. Inicie o servidor:
```bash
php artisan serve
```

---

## 🚀 Recursos Principais

✅ **Autenticação Real** — Login com banco de dados  
✅ **Hierarquias** — Superadmin > Professor > Líder > Membro  
✅ **Kanban de Tarefas** — To-do | Doing | Done  
✅ **Gerenciamento de Eventos** — Calendario integrado  
✅ **Notificações** — Em tempo real (polling)  
✅ **Equipes** — Redação, Vídeo, Foto, Mídia, Entrevista  
✅ **Responsabilidades** — Atribuir tarefas a membros específicos  
✅ **Prioridades** — Baixa, Média, Alta  

---

## 🆘 Troubleshooting

**"Connection refused"**
- Certifique-se de que MySQL está rodando
- Verifique credenciais em `.env`

**"Token inválido"**
- Limpe sessionStorage no navegador
- Faça login novamente

**"CORS error"**
- Backend deve estar em `http://localhost:8000`
- Frontend pode estar em qualquer origem (CORS já configurado)

**Porta 8000 já em uso?**
```bash
php artisan serve --port=8001
```

---

## 📚 Documentação Completa

Veja `README.md` para documentação detalhada da API, banco de dados, endpoints, e more.

---

**Pronto! 🎉 Comece a usar agora!**
