/**
 * Script untuk generate file SQL dengan bcrypt hash yang valid.
 * Jalankan: node database/generate_sql.js
 * Output  : database/pelaporan_db.sql (diperbarui dengan hash yang benar)
 */

const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const SALT_ROUNDS = 12;

const users = [
  { password: 'superadmin123', label: 'super_admin' },
  { password: 'admin123',      label: 'admin'       },
  { password: 'user123',       label: 'user'        },
];

(async () => {
  console.log('Generating bcrypt hashes...');

  const hashes = {};
  for (const u of users) {
    hashes[u.label] = await bcrypt.hash(u.password, SALT_ROUNDS);
    console.log(`  ${u.label}: ${hashes[u.label]}`);
  }

  const sql = `-- ============================================================
--  PELAPORAN DATABASE
--  Database: pelaporan_db
--  Charset : utf8mb4
--  Generated: ${new Date().toISOString()}
-- ============================================================

CREATE DATABASE IF NOT EXISTS \`pelaporan_db\`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE \`pelaporan_db\`;

-- ============================================================
--  TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS \`users\` (
  \`id\`          CHAR(36)        NOT NULL,
  \`nama\`        VARCHAR(100)    NOT NULL,
  \`email\`       VARCHAR(150)    NOT NULL,
  \`password\`    VARCHAR(255)    NOT NULL,
  \`role\`        ENUM('user','admin','super_admin') NOT NULL DEFAULT 'user',
  \`no_telepon\`  VARCHAR(20)     DEFAULT NULL,
  \`alamat\`      TEXT            DEFAULT NULL,
  \`is_active\`   TINYINT(1)      NOT NULL DEFAULT 1,
  \`createdAt\`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updatedAt\`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_users_email\` (\`email\`),
  KEY \`idx_users_role\` (\`role\`),
  KEY \`idx_users_is_active\` (\`is_active\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: laporan
-- ============================================================
CREATE TABLE IF NOT EXISTS \`laporan\` (
  \`id\`            CHAR(36)      NOT NULL,
  \`judul\`         VARCHAR(200)  NOT NULL,
  \`deskripsi\`     TEXT          NOT NULL,
  \`kategori\`      ENUM('infrastruktur','lingkungan','keamanan','sosial','lainnya')
                                NOT NULL DEFAULT 'lainnya',
  \`status\`        ENUM('menunggu','diproses','selesai','ditolak')
                                NOT NULL DEFAULT 'menunggu',
  \`lokasi\`        VARCHAR(255)  DEFAULT NULL,
  \`latitude\`      DECIMAL(10,8) DEFAULT NULL,
  \`longitude\`     DECIMAL(11,8) DEFAULT NULL,
  \`gambar\`        JSON          DEFAULT NULL COMMENT 'Array of image filenames',
  \`user_id\`       CHAR(36)      NOT NULL,
  \`catatan_admin\` TEXT          DEFAULT NULL,
  \`createdAt\`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updatedAt\`     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`idx_laporan_user_id\`  (\`user_id\`),
  KEY \`idx_laporan_status\`   (\`status\`),
  KEY \`idx_laporan_kategori\` (\`kategori\`),
  KEY \`idx_laporan_created\`  (\`createdAt\`),
  CONSTRAINT \`fk_laporan_user\`
    FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: komentar
-- ============================================================
CREATE TABLE IF NOT EXISTS \`komentar\` (
  \`id\`          CHAR(36)    NOT NULL,
  \`isi\`         TEXT        NOT NULL,
  \`laporan_id\`  CHAR(36)    NOT NULL,
  \`user_id\`     CHAR(36)    NOT NULL,
  \`is_internal\` TINYINT(1)  NOT NULL DEFAULT 0
                            COMMENT 'Komentar internal hanya terlihat oleh admin/super_admin',
  \`createdAt\`   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updatedAt\`   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`idx_komentar_laporan_id\`  (\`laporan_id\`),
  KEY \`idx_komentar_user_id\`     (\`user_id\`),
  KEY \`idx_komentar_is_internal\` (\`is_internal\`),
  CONSTRAINT \`fk_komentar_laporan\`
    FOREIGN KEY (\`laporan_id\`) REFERENCES \`laporan\` (\`id\`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT \`fk_komentar_user\`
    FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  SEED DATA
-- ============================================================

INSERT INTO \`users\` (\`id\`, \`nama\`, \`email\`, \`password\`, \`role\`, \`no_telepon\`, \`alamat\`, \`is_active\`, \`createdAt\`, \`updatedAt\`)
VALUES
  (
    'a1b2c3d4-0001-0001-0001-000000000001',
    'Super Admin',
    'superadmin@pelaporan.com',
    '${hashes['super_admin']}',
    'super_admin',
    '081234567890',
    NULL,
    1,
    NOW(), NOW()
  ),
  (
    'a1b2c3d4-0002-0002-0002-000000000002',
    'Admin Pelaporan',
    'admin@pelaporan.com',
    '${hashes['admin']}',
    'admin',
    '081234567891',
    NULL,
    1,
    NOW(), NOW()
  ),
  (
    'a1b2c3d4-0003-0003-0003-000000000003',
    'Budi Santoso',
    'user@pelaporan.com',
    '${hashes['user']}',
    'user',
    '081234567892',
    'Jl. Contoh No. 1, Jakarta',
    1,
    NOW(), NOW()
  );

INSERT INTO \`laporan\` (\`id\`, \`judul\`, \`deskripsi\`, \`kategori\`, \`status\`, \`lokasi\`, \`gambar\`, \`user_id\`, \`createdAt\`, \`updatedAt\`)
VALUES
  (
    'b1b2c3d4-0001-0001-0001-000000000001',
    'Jalan Berlubang di Jl. Sudirman',
    'Terdapat lubang besar di tengah jalan yang membahayakan pengendara motor dan mobil.',
    'infrastruktur',
    'menunggu',
    'Jl. Sudirman No. 10, Jakarta Pusat',
    '[]',
    'a1b2c3d4-0003-0003-0003-000000000003',
    NOW(), NOW()
  ),
  (
    'b1b2c3d4-0002-0002-0002-000000000002',
    'Sampah Menumpuk di Taman Kota',
    'Sampah sudah menumpuk selama 3 hari dan menimbulkan bau tidak sedap.',
    'lingkungan',
    'diproses',
    'Taman Kota Blok M, Jakarta Selatan',
    '[]',
    'a1b2c3d4-0003-0003-0003-000000000003',
    NOW(), NOW()
  );

INSERT INTO \`komentar\` (\`id\`, \`isi\`, \`laporan_id\`, \`user_id\`, \`is_internal\`, \`createdAt\`, \`updatedAt\`)
VALUES
  (
    'c1b2c3d4-0001-0001-0001-000000000001',
    'Laporan Anda telah kami terima dan sedang dalam proses penanganan.',
    'b1b2c3d4-0001-0001-0001-000000000001',
    'a1b2c3d4-0002-0002-0002-000000000002',
    0,
    NOW(), NOW()
  ),
  (
    'c1b2c3d4-0002-0002-0002-000000000002',
    'Sudah diteruskan ke Dinas PU untuk penanganan lebih lanjut.',
    'b1b2c3d4-0002-0002-0002-000000000002',
    'a1b2c3d4-0002-0002-0002-000000000002',
    0,
    NOW(), NOW()
  ),
  (
    'c1b2c3d4-0003-0003-0003-000000000003',
    '[INTERNAL] Koordinasi dengan petugas lapangan sudah dilakukan.',
    'b1b2c3d4-0002-0002-0002-000000000002',
    'a1b2c3d4-0001-0001-0001-000000000001',
    1,
    NOW(), NOW()
  );
`;

  const outputPath = path.join(__dirname, '..', 'config', 'pelaporan_db.sql');
  fs.writeFileSync(outputPath, sql, 'utf8');
  console.log(`\n✅ File SQL berhasil digenerate: ${outputPath}`);
  console.log('\nAkun default:');
  console.log('  superadmin@pelaporan.com / superadmin123');
  console.log('  admin@pelaporan.com      / admin123');
  console.log('  user@pelaporan.com       / user123');
})();
