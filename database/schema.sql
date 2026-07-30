-- =====================================================================
--  Nextzen Softech — MySQL schema (MySQL 5.7+ / MariaDB 10.3+, InnoDB)
--  Import:  mysql -u USER -p DBNAME < database/schema.sql
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------- users
CREATE TABLE IF NOT EXISTS `users` (
  `id`            CHAR(36)     NOT NULL,
  `email`         VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name`     VARCHAR(255) DEFAULT '',
  `avatar_url`    TEXT,
  `reset_token`   VARCHAR(255) DEFAULT NULL,
  `reset_expires` DATETIME     DEFAULT NULL,
  `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Kept as a view-like mirror of users so existing "profiles" reads keep working
CREATE TABLE IF NOT EXISTS `profiles` (
  `id`         CHAR(36)     NOT NULL,
  `email`      VARCHAR(255) DEFAULT NULL,
  `full_name`  VARCHAR(255) DEFAULT '',
  `avatar_url` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_profiles_user` FOREIGN KEY (`id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `user_roles` (
  `id`      CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `role`    ENUM('super_admin','admin','editor') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_role` (`user_id`,`role`),
  CONSTRAINT `fk_roles_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------- content
CREATE TABLE IF NOT EXISTS `services` (
  `id`               CHAR(36) NOT NULL,
  `title`            VARCHAR(255) NOT NULL,
  `slug`             VARCHAR(255) NOT NULL,
  `description`      LONGTEXT,
  `icon`             VARCHAR(255) DEFAULT NULL,
  `image`            TEXT,
  `seo_title`        VARCHAR(255) DEFAULT NULL,
  `meta_description` TEXT,
  `status`           VARCHAR(32) NOT NULL DEFAULT 'active',
  `sort_order`       INT DEFAULT 0,
  `created_at`       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_services_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `projects` (
  `id`              CHAR(36) NOT NULL,
  `title`           VARCHAR(255) NOT NULL,
  `client_name`     VARCHAR(255) DEFAULT NULL,
  `description`     LONGTEXT,
  `images`          JSON,
  `tech_used`       JSON,
  `project_url`     TEXT,
  `category`        VARCHAR(255) DEFAULT NULL,
  `completion_date` DATE DEFAULT NULL,
  `status`          VARCHAR(32) NOT NULL DEFAULT 'in_progress',
  `created_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `posts` (
  `id`               CHAR(36) NOT NULL,
  `title`            VARCHAR(255) NOT NULL,
  `slug`             VARCHAR(255) NOT NULL,
  `content`          LONGTEXT,
  `featured_image`   TEXT,
  `category`         VARCHAR(255) DEFAULT NULL,
  `tags`             JSON,
  `seo_title`        VARCHAR(255) DEFAULT NULL,
  `meta_description` TEXT,
  `status`           VARCHAR(32) NOT NULL DEFAULT 'draft',
  `created_by`       CHAR(36) DEFAULT NULL,
  `created_at`       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_posts_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `pages` (
  `id`               CHAR(36) NOT NULL,
  `title`            VARCHAR(255) NOT NULL,
  `slug`             VARCHAR(255) NOT NULL,
  `content`          LONGTEXT,
  `featured_image`   TEXT,
  `seo_title`        VARCHAR(255) DEFAULT NULL,
  `meta_description` TEXT,
  `status`           VARCHAR(32) NOT NULL DEFAULT 'draft',
  `blocks`           JSON,
  `created_by`       CHAR(36) DEFAULT NULL,
  `created_at`       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pages_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `testimonials` (
  `id`          CHAR(36) NOT NULL,
  `client_name` VARCHAR(255) NOT NULL,
  `company`     VARCHAR(255) DEFAULT NULL,
  `photo`       TEXT,
  `review`      LONGTEXT NOT NULL,
  `rating`      INT NOT NULL DEFAULT 5,
  `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `homepage_sliders` (
  `id`                    CHAR(36) NOT NULL,
  `title`                 VARCHAR(255) NOT NULL,
  `subtitle`              TEXT,
  `button_text`           VARCHAR(120) DEFAULT 'Learn More',
  `button_link`           VARCHAR(255) DEFAULT '/services',
  `secondary_button_text` VARCHAR(120) DEFAULT NULL,
  `secondary_button_link` VARCHAR(255) DEFAULT NULL,
  `background_image`      TEXT,
  `order_no`              INT NOT NULL DEFAULT 0,
  `status`                VARCHAR(32) NOT NULL DEFAULT 'active',
  `created_at`            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------- menus
CREATE TABLE IF NOT EXISTS `menus` (
  `id`         CHAR(36) NOT NULL,
  `name`       VARCHAR(255) NOT NULL,
  `slug`       VARCHAR(255) NOT NULL,
  `location`   VARCHAR(64) NOT NULL DEFAULT 'header',
  `items`      JSON,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_menus_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `menu_items` (
  `id`         CHAR(36) NOT NULL,
  `menu_id`    CHAR(36) NOT NULL,
  `title`      VARCHAR(255) NOT NULL,
  `type`       VARCHAR(32) NOT NULL DEFAULT 'custom',
  `source_id`  CHAR(36) DEFAULT NULL,
  `url`        VARCHAR(512) NOT NULL DEFAULT '#',
  `parent_id`  CHAR(36) DEFAULT NULL,
  `target`     VARCHAR(16) NOT NULL DEFAULT '_self',
  `order_no`   INT NOT NULL DEFAULT 0,
  `status`     VARCHAR(32) NOT NULL DEFAULT 'active',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_menu_items_menu` (`menu_id`),
  CONSTRAINT `fk_menu_items_menu` FOREIGN KEY (`menu_id`) REFERENCES `menus`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------- crm / billing
CREATE TABLE IF NOT EXISTS `clients` (
  `id`           CHAR(36) NOT NULL,
  `name`         VARCHAR(255) NOT NULL,
  `company_name` VARCHAR(255) DEFAULT NULL,
  `gst_number`   VARCHAR(64) DEFAULT NULL,
  `email`        VARCHAR(255) DEFAULT NULL,
  `mobile`       VARCHAR(64) DEFAULT NULL,
  `address`      TEXT,
  `city`         VARCHAR(120) DEFAULT NULL,
  `state`        VARCHAR(120) DEFAULT NULL,
  `country`      VARCHAR(120) DEFAULT 'India',
  `pincode`      VARCHAR(32) DEFAULT NULL,
  `created_at`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `invoices` (
  `id`             CHAR(36) NOT NULL,
  `invoice_number` VARCHAR(64) NOT NULL,
  `client_id`      CHAR(36) DEFAULT NULL,
  `client_name`    VARCHAR(255) NOT NULL,
  `client_email`   VARCHAR(255) DEFAULT NULL,
  `client_phone`   VARCHAR(64) DEFAULT NULL,
  `client_gst`     VARCHAR(64) DEFAULT NULL,
  `company_gst`    VARCHAR(64) DEFAULT NULL,
  `service`        VARCHAR(255) DEFAULT NULL,
  `amount`         DECIMAL(12,2) NOT NULL DEFAULT 0,
  `subtotal`       DECIMAL(12,2) NOT NULL DEFAULT 0,
  `gst_percent`    DECIMAL(6,2)  NOT NULL DEFAULT 18,
  `tax`            DECIMAL(12,2) NOT NULL DEFAULT 0,
  `total`          DECIMAL(12,2) NOT NULL DEFAULT 0,
  `invoice_date`   DATE DEFAULT NULL,
  `due_date`       DATE DEFAULT NULL,
  `notes`          TEXT,
  `status`         VARCHAR(32) NOT NULL DEFAULT 'pending',
  `created_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_invoice_number` (`invoice_number`),
  KEY `idx_invoices_client` (`client_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `invoice_items` (
  `id`           CHAR(36) NOT NULL,
  `invoice_id`   CHAR(36) NOT NULL,
  `service_name` VARCHAR(255) NOT NULL,
  `description`  TEXT,
  `qty`          INT NOT NULL DEFAULT 1,
  `rate`         DECIMAL(12,2) NOT NULL DEFAULT 0,
  `amount`       DECIMAL(12,2) NOT NULL DEFAULT 0,
  `created_at`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_items_invoice` (`invoice_id`),
  CONSTRAINT `fk_items_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------- misc / system
CREATE TABLE IF NOT EXISTS `leads` (
  `id`          CHAR(36) NOT NULL,
  `name`        VARCHAR(255) NOT NULL,
  `email`       VARCHAR(255) NOT NULL,
  `phone`       VARCHAR(64) DEFAULT NULL,
  `message`     TEXT,
  `source_page` VARCHAR(255) DEFAULT NULL,
  `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `key`        VARCHAR(191) NOT NULL,
  `value`      JSON NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `chatbot_faqs` (
  `id`         CHAR(36) NOT NULL,
  `question`   TEXT NOT NULL,
  `answer`     TEXT NOT NULL,
  `sort_order` INT DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `email_templates` (
  `id`          CHAR(36) NOT NULL,
  `name`        VARCHAR(255) NOT NULL,
  `slug`        VARCHAR(255) NOT NULL,
  `subject`     VARCHAR(255) NOT NULL DEFAULT '',
  `body`        LONGTEXT,
  `description` TEXT,
  `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_email_templates_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id`         CHAR(36) NOT NULL,
  `user_email` VARCHAR(255) DEFAULT NULL,
  `action`     VARCHAR(255) NOT NULL,
  `module`     VARCHAR(120) DEFAULT NULL,
  `details`    TEXT,
  `ip_address` VARCHAR(64) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
