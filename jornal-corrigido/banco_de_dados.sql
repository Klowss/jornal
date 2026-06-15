-- ═══════════════════════════════════════════════════════════════
--  JORNAL IFNMG — Script completo do banco de dados
--  MySQL 5.7+ / MariaDB 10.3+
--
--  Como usar:
--    mysql -u root -p < banco_de_dados.sql
--  Ou cole este script no phpMyAdmin / DBeaver / MySQL Workbench
-- ═══════════════════════════════════════════════════════════════

-- ── Cria e seleciona o banco ─────────────────────────────────
CREATE DATABASE IF NOT EXISTS `jornal_ifnmg`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `jornal_ifnmg`;

-- ── Desativa verificações temporariamente ─────────────────────
SET FOREIGN_KEY_CHECKS = 0;

-- ── Apaga tabelas existentes (para re-execução limpa) ─────────
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `tasks`;
DROP TABLE IF EXISTS `events`;
DROP TABLE IF EXISTS `personal_access_tokens`;
DROP TABLE IF EXISTS `users`;

-- ════════════════════════════════════════════════
--  TABELA: users
-- ════════════════════════════════════════════════
CREATE TABLE `users` (
  `id`             BIGINT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `name`           VARCHAR(255)       NOT NULL,
  `email`          VARCHAR(255)       NOT NULL,
  `password`       VARCHAR(255)       NOT NULL,
  `team`           VARCHAR(255)       NOT NULL DEFAULT 'redacao'
                   COMMENT 'redacao|video|foto|midia|entrevista',
  `hier`           ENUM('superadmin','professor','lider','membro')
                   NOT NULL DEFAULT 'membro',
  `status`         ENUM('active','suspended','pending')
                   NOT NULL DEFAULT 'active',
  `remember_token` VARCHAR(100)       DEFAULT NULL,
  `created_at`     TIMESTAMP          NULL DEFAULT NULL,
  `updated_at`     TIMESTAMP          NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ════════════════════════════════════════════════
--  TABELA: personal_access_tokens  (Laravel Sanctum)
-- ════════════════════════════════════════════════
CREATE TABLE `personal_access_tokens` (
  `id`             BIGINT UNSIGNED    NOT NULL AUTO_INCREMENT,
  `tokenable_type` VARCHAR(255)       NOT NULL,
  `tokenable_id`   BIGINT UNSIGNED    NOT NULL,
  `name`           VARCHAR(255)       NOT NULL,
  `token`          VARCHAR(64)        NOT NULL,
  `abilities`      TEXT               DEFAULT NULL,
  `last_used_at`   TIMESTAMP          NULL DEFAULT NULL,
  `expires_at`     TIMESTAMP          NULL DEFAULT NULL,
  `created_at`     TIMESTAMP          NULL DEFAULT NULL,
  `updated_at`     TIMESTAMP          NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`, `tokenable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ════════════════════════════════════════════════
--  TABELA: events
-- ════════════════════════════════════════════════
CREATE TABLE `events` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`      VARCHAR(255)    NOT NULL,
  `date`       DATE            NOT NULL,
  `desc`       TEXT            DEFAULT NULL,
  `teams`      JSON            DEFAULT NULL
               COMMENT 'Array de equipes envolvidas',
  `created_by` BIGINT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP       NULL DEFAULT NULL,
  `updated_at` TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `events_created_by_foreign` (`created_by`),
  CONSTRAINT `events_created_by_foreign`
    FOREIGN KEY (`created_by`)
    REFERENCES `users` (`id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ════════════════════════════════════════════════
--  TABELA: tasks
-- ════════════════════════════════════════════════
CREATE TABLE `tasks` (
  `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`          VARCHAR(255)    NOT NULL,
  `desc`           TEXT            DEFAULT NULL,
  `team`           VARCHAR(255)    NOT NULL
                   COMMENT 'redacao|video|foto|midia|entrevista',
  `status`         ENUM('todo','doing','done')
                   NOT NULL DEFAULT 'todo',
  `priority`       ENUM('low','medium','high')
                   NOT NULL DEFAULT 'medium',
  `due_date`       DATE            DEFAULT NULL,
  `created_by`     BIGINT UNSIGNED DEFAULT NULL,
  `assigned_to_id` BIGINT UNSIGNED DEFAULT NULL,
  `assigned_to`    VARCHAR(255)    DEFAULT NULL
                   COMMENT 'Cache do nome do responsável',
  `created_at`     TIMESTAMP       NULL DEFAULT NULL,
  `updated_at`     TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `tasks_created_by_foreign` (`created_by`),
  KEY `tasks_assigned_to_id_foreign` (`assigned_to_id`),
  CONSTRAINT `tasks_created_by_foreign`
    FOREIGN KEY (`created_by`)
    REFERENCES `users` (`id`)
    ON DELETE SET NULL,
  CONSTRAINT `tasks_assigned_to_id_foreign`
    FOREIGN KEY (`assigned_to_id`)
    REFERENCES `users` (`id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ════════════════════════════════════════════════
--  TABELA: notifications
-- ════════════════════════════════════════════════
CREATE TABLE `notifications` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`      VARCHAR(255)    NOT NULL,
  `text`       TEXT            NOT NULL,
  `team`       VARCHAR(255)    DEFAULT NULL
               COMMENT 'null = global; nome da equipe = só para essa equipe',
  `user_id`    BIGINT UNSIGNED DEFAULT NULL
               COMMENT 'null = para toda equipe; ID = só para esse usuário',
  `read`       TINYINT(1)      NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP       NULL DEFAULT NULL,
  `updated_at` TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_user_id_foreign` (`user_id`),
  CONSTRAINT `notifications_user_id_foreign`
    FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Reativa verificações ──────────────────────────────────────
SET FOREIGN_KEY_CHECKS = 1;


-- ════════════════════════════════════════════════
--  DADOS INICIAIS (seeds)
--  Senhas geradas com bcrypt (custo 12)
--  Para gerar novas: php -r "echo password_hash('senha', PASSWORD_BCRYPT, ['cost'=>12]);"
-- ════════════════════════════════════════════════

-- ── Usuários ─────────────────────────────────────────────────
INSERT INTO `users` (`name`, `email`, `password`, `team`, `hier`, `status`, `created_at`, `updated_at`) VALUES
('Ana',          'ana@aluno.ifnmg.edu.br',        '$2y$12$vX8IlOHusfMgoMTOVvx1zu3EZHTBwXkZwVJhv3LXCc5BV8yN59OFa', 'redacao',    'superadmin', 'active', NOW(), NOW()),
('Montanari',    'montanari@aluno.ifnmg.edu.br',  '$2y$12$AhjdVAoOrdNuV0A181as6u/e76aV1dilr3aO/N1xlhHn5OrArCPFq', 'redacao',    'superadmin', 'active', NOW(), NOW()),
('Prof. Souza',  'souza@aluno.ifnmg.edu.br',      '$2y$12$krGIqCIKfN9wbqAl2Vk0h.ZpGQ2ADbAImo3ynV8woTMbtOLJI4fXa', 'redacao',    'professor',  'active', NOW(), NOW()),
('Carlos Lima',  'carlos@aluno.ifnmg.edu.br',     '$2y$12$s0r7NZZihR9JAKsI6oweluAejBc9Wtm5Z4z67Mv8a9uALs5VshN/G', 'video',      'lider',      'active', NOW(), NOW()),
('Bia Neves',    'bia@aluno.ifnmg.edu.br',        '$2y$12$BJO1JWOpfPky9Ox2MCMTFuha5bYNFbhdserAZGIF2vBx4y4WQ5D5W', 'foto',       'lider',      'active', NOW(), NOW()),
('Lucas Mota',   'lucas@aluno.ifnmg.edu.br',      '$2y$12$YNRC108jaTrIi0OvmoisvOboMe6QSHuQ/B4g44nIpiFAWaq12Kdny', 'redacao',    'membro',     'active', NOW(), NOW()),
('Fer Reis',     'fer@aluno.ifnmg.edu.br',        '$2y$12$H4O3/dtBMO6E6o4XQCfMO.l.zlZUkeAgn7rbALxXENOajuk7xEiwa', 'midia',      'membro',     'active', NOW(), NOW()),
('Pedro Silva',  'pedro@aluno.ifnmg.edu.br',      '$2y$12$3MCtw2Unav4qji.G9BBpPulsxhfH5Ddeen1Bi/WAS9QzzxXTQmz1u', 'entrevista', 'membro',     'active', NOW(), NOW()),
('Julia Castro', 'julia@aluno.ifnmg.edu.br',      '$2y$12$Zk7k3zSdJZcY4e/L6A75ZeOPK/EwQpDPLIzAuYvkSyLyOm0.8/cw2', 'foto',       'membro',     'active', NOW(), NOW());

-- Senhas correspondentes: ana123, mont123, prof123, carlos123, bia123,
-- lucas123, fer123, pedro123 e julia123.

-- ── Eventos ──────────────────────────────────────────────────
INSERT INTO `events` (`title`, `date`, `desc`, `teams`, `created_by`, `created_at`, `updated_at`) VALUES
('Feira de Ciências', '2026-07-15', 'Cobertura das apresentações no pátio central.',
 '["foto","redacao","video"]', 3, NOW(), NOW()),

('Palestra sobre IA', '2026-07-22', 'Gravar palestra do Prof. Alves — Bloco B.',
 '["video","entrevista"]', 3, NOW(), NOW()),

('Reunião de Pauta', '2026-07-08', 'Sala 12, 14h. Definir pautas do mês.',
 '["redacao"]', 1, NOW(), NOW()),

('Visita Técnica', '2026-07-29', 'Cobertura da visita ao campus Almenara.',
 '["foto","midia"]', 3, NOW(), NOW());

-- ── Tarefas ───────────────────────────────────────────────────
INSERT INTO `tasks` (`title`, `desc`, `team`, `status`, `priority`, `due_date`, `created_by`, `assigned_to`, `assigned_to_id`, `created_at`, `updated_at`) VALUES
('Editar teaser Feira',   'Vídeo de 30s para o Instagram.',              'video',      'todo',  'high',   '2026-07-10', 4, 'Carlos Lima', 4, NOW(), NOW()),
('Agendar posts semana',  'Cronograma semanal de publicações.',          'midia',      'doing', 'medium', NULL,         3, 'Fer Reis',    7, NOW(), NOW()),
('Artigo sobre gincana',  'Texto de 500 palavras para o site.',          'redacao',    'done',  'low',    NULL,         3, 'Lucas Mota',  6, NOW(), NOW()),
('Fotos do laboratório',  'Registro das aulas práticas de química.',     'foto',       'todo',  'medium', '2026-07-12', 5, 'Julia Castro',9, NOW(), NOW()),
('Entrevista c/ diretora','Pauta: projetos para o 2º semestre.',        'entrevista', 'todo',  'high',   '2026-07-15', 3, 'Pedro Silva', 8, NOW(), NOW()),
('Roteiro ep. 3',         'Roteiro do terceiro episódio do podcast.',    'redacao',    'doing', 'medium', NULL,         6, 'Lucas Mota',  6, NOW(), NOW());

-- ── Notificações ─────────────────────────────────────────────
INSERT INTO `notifications` (`title`, `text`, `team`, `user_id`, `read`, `created_at`, `updated_at`) VALUES
('Bem-vindos ao sistema!',
 'O portal do Jornal IFNMG foi lançado. Bem-vindos à equipe!',
 NULL, NULL, 0, NOW(), NOW()),

('Novo evento criado',
 '"Feira de Ciências" foi adicionado para 15/07/2026.',
 'redacao', NULL, 0, NOW(), NOW()),

('Nova demanda atribuída',
 'Você foi designado para: "Roteiro ep. 3" pela equipe de redacao.',
 'redacao', 6, 0, NOW(), NOW()),

('Tarefa concluída',
 '"Artigo sobre gincana" foi marcado como concluído.',
 'redacao', NULL, 1, NOW(), NOW());


-- ════════════════════════════════════════════════
--  VERIFICAÇÃO (opcional — rode para confirmar)
-- ════════════════════════════════════════════════
-- SELECT 'users' AS tabela, COUNT(*) AS registros FROM users
-- UNION ALL SELECT 'events',       COUNT(*) FROM events
-- UNION ALL SELECT 'tasks',        COUNT(*) FROM tasks
-- UNION ALL SELECT 'notifications', COUNT(*) FROM notifications;
