#!/bin/bash
# ═══════════════════════════════════════════════════════
#  SETUP — Jornal IFNMG
#  Configura o backend Laravel 11 + MySQL automaticamente
# ═══════════════════════════════════════════════════════

set -e
cd "$(dirname "$0")"

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║      JORNAL IFNMG — Setup Automático     ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# ── 1. Verificar PHP ─────────────────────────────────
echo "▶ Verificando PHP..."
if ! command -v php &>/dev/null; then
  echo "✗ PHP não encontrado. Instale PHP 8.2 ou superior."
  exit 1
fi
PHP_VER=$(php -r "echo PHP_MAJOR_VERSION.'.'.PHP_MINOR_VERSION;")
echo "  PHP $PHP_VER encontrado."

# ── 2. Verificar Composer ────────────────────────────
echo "▶ Verificando Composer..."
if ! command -v composer &>/dev/null; then
  echo "✗ Composer não encontrado."
  echo "  Instale em: https://getcomposer.org/download/"
  exit 1
fi
echo "  Composer encontrado."

# ── 3. Instalar dependências ─────────────────────────
echo "▶ Instalando dependências PHP (composer install)..."
composer install --no-interaction --prefer-dist --optimize-autoloader

# ── 4. Configurar .env ──────────────────────────────
echo "▶ Configurando arquivo .env..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "  .env criado a partir de .env.example"
else
  echo "  .env já existe, mantendo configuração atual."
fi

# ── 5. Gerar APP_KEY ────────────────────────────────
echo "▶ Gerando APP_KEY..."
php artisan key:generate --force

# ── 6. Configurar banco de dados ────────────────────
echo ""
echo "══════════════════════════════════════════════"
echo "  CONFIGURAÇÃO DO BANCO DE DADOS (MySQL)"
echo "══════════════════════════════════════════════"
echo ""
read -p "  Host MySQL [127.0.0.1]: " DB_HOST
DB_HOST=${DB_HOST:-127.0.0.1}

read -p "  Porta MySQL [3306]: " DB_PORT
DB_PORT=${DB_PORT:-3306}

read -p "  Nome do banco [jornal_ifnmg]: " DB_NAME
DB_NAME=${DB_NAME:-jornal_ifnmg}

read -p "  Usuário MySQL [root]: " DB_USER
DB_USER=${DB_USER:-root}

read -sp "  Senha MySQL (Enter = sem senha): " DB_PASS
echo ""

# Atualiza .env com dados do MySQL
sed -i "s|^DB_CONNECTION=.*|DB_CONNECTION=mysql|" .env
sed -i "s|^#.*DB_CONNECTION=mysql|DB_CONNECTION=mysql|" .env
sed -i "s|^DB_HOST=.*|DB_HOST=${DB_HOST}|" .env
sed -i "s|^DB_PORT=.*|DB_PORT=${DB_PORT}|" .env
sed -i "s|^DB_DATABASE=.*|DB_DATABASE=${DB_NAME}|" .env
sed -i "s|^DB_USERNAME=.*|DB_USERNAME=${DB_USER}|" .env
sed -i "s|^DB_PASSWORD=.*|DB_PASSWORD=${DB_PASS}|" .env

# Remove linhas de SQLite se existirem
sed -i '/^DB_CONNECTION=sqlite/d' .env
sed -i '/^# DB_CONNECTION=mysql/d' .env

echo ""
echo "▶ Criando banco de dados (se não existir)..."

# Monta o argumento de senha corretamente (evita erro com senha vazia)
if [ -z "$DB_PASS" ]; then
  MYSQL_PASS_ARG=""
else
  MYSQL_PASS_ARG="-p${DB_PASS}"
fi

mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" $MYSQL_PASS_ARG \
  -e "CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null \
  && echo "  Banco '${DB_NAME}' pronto." \
  || echo "  ⚠ Não foi possível criar o banco automaticamente. Crie manualmente: CREATE DATABASE ${DB_NAME};"

# ── 7. Rodar migrations e seeds ──────────────────────
echo "▶ Rodando migrations..."
php artisan migrate --force

echo "▶ Rodando seeders (dados iniciais)..."
php artisan db:seed --force

# ── 8. Armazenamento ────────────────────────────────
echo "▶ Criando link de armazenamento..."
php artisan storage:link 2>/dev/null || true

# ── 9. Permissões ───────────────────────────────────
echo "▶ Ajustando permissões..."
chmod -R 775 storage bootstrap/cache 2>/dev/null || true

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║           Setup concluído! ✓             ║"
echo "╚══════════════════════════════════════════╝"
echo ""
echo "  Para iniciar o servidor backend:"
echo "  ──────────────────────────────────────────"
echo "  php artisan serve"
echo ""
echo "  Depois abra o frontend:"
echo "  ──────────────────────────────────────────"
echo "  Abra  ../frontend/login.html  no navegador"
echo ""
echo "  Contas de exemplo:"
echo "  ──────────────────────────────────────────"
echo "  ana@aluno.ifnmg.edu.br       / ana123    (Superadmin)"
echo "  montanari@aluno.ifnmg.edu.br / mont123   (Superadmin)"
echo "  souza@aluno.ifnmg.edu.br     / prof123   (Professor)"
echo "  carlos@aluno.ifnmg.edu.br    / carlos123 (Líder - Vídeo)"
echo "  bia@aluno.ifnmg.edu.br       / bia123    (Líder - Foto)"
echo "  lucas@aluno.ifnmg.edu.br     / lucas123  (Membro - Redação)"
echo ""
