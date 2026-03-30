-- ========================================
-- Script de inicialización de BD - APOLO
-- ========================================

-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS apolo_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Seleccionar la BD
USE apolo_db;

-- ========================================
-- Tabla de usuarios
-- ========================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID único del usuario en el sistema',
  nexudus_user_id BIGINT NULL COMMENT 'ID del usuario en API 1 (sys/users)',
  nexudus_coworker_id BIGINT NULL COMMENT 'ID del coworker en API 2 (spaces/coworkers)',
  fullname VARCHAR(255) NOT NULL COMMENT 'Nombre completo del usuario',
  email VARCHAR(255) NOT NULL COMMENT 'Email del usuario',
  address TEXT NULL COMMENT 'Dirección del usuario',
  user_active BOOLEAN DEFAULT true COMMENT 'Indica si el usuario está activo',
  coworker_contract_ids JSON NULL COMMENT 'IDs de contratos de coworking asignados',
  is_licensed_client BOOLEAN DEFAULT false COMMENT 'true si tiene licencia de cliente',
  source_user JSON NULL COMMENT 'Respuesta original completa de API 1',
  source_coworker JSON NULL COMMENT 'Respuesta original completa de API 2',
  last_synced_at DATETIME NULL COMMENT 'Última fecha de sincronización',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación del registro',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Fecha de última actualización',

  UNIQUE KEY uq_users_email (email),
  INDEX idx_nexudus_user_id (nexudus_user_id),
  INDEX idx_nexudus_coworker_id (nexudus_coworker_id),
  INDEX idx_email (email),
  INDEX idx_is_licensed_client (is_licensed_client),
  INDEX idx_user_active (user_active),
  INDEX idx_last_synced_at (last_synced_at)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci
COMMENT='Tabla de usuarios sincronizados desde Nexudus APIs';

-- ========================================
-- Tabla de contratos por usuario
-- ========================================
CREATE TABLE IF NOT EXISTS user_contracts (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID único del registro de contrato',
  user_id INT NOT NULL COMMENT 'Referencia al usuario',
  contract_id VARCHAR(255) NOT NULL COMMENT 'ID del contrato de coworking',
  contract_name VARCHAR(255) NULL COMMENT 'Nombre descriptivo del contrato',
  is_active BOOLEAN DEFAULT true COMMENT 'Si el contrato está activo',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Fecha de última actualización',

  CONSTRAINT fk_user_contract_user_id
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,

  INDEX idx_user_id (user_id),
  INDEX idx_contract_id (contract_id),
  INDEX idx_is_active (is_active),

  UNIQUE KEY unique_user_contract (user_id, contract_id)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci
COMMENT='Tabla de contratos de coworking asignados a usuarios';

-- ========================================
-- Verificación
-- ========================================
SHOW TABLES;
DESCRIBE users;
DESCRIBE user_contracts;

SELECT COUNT(*) AS total_usuarios FROM users;
SELECT COUNT(*) AS total_contratos FROM user_contracts;