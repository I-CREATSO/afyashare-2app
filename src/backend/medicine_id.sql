-- ============================================================
-- AfyaShare — Unified Medicine + Donation Schema
-- medicine_id.sql
-- ============================================================
-- PURPOSE:
--   Replace free-text donation.name with a medicine_id FK.
--   Search is performed against medicines.normalized_ar / normalized_fr,
--   NEVER against donations text directly.
-- ============================================================

-- ─────────────────────────────────────────────────────────
-- 1. MEDICINES TABLE  (merged from Medicament1 + Medicament2)
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS medicines (
    id                  BIGINT       PRIMARY KEY AUTO_INCREMENT,
    -- Source from MEDICAMENT table
    source_id           INT          NULL COMMENT 'Original ID from Medicament1/2',
    num_enregistrement  VARCHAR(80)  NULL,
    code                VARCHAR(20)  NULL,

    -- Bilingual names (FR mandatory, AR nullable for computed later)
    name_fr             VARCHAR(300) NOT NULL COMMENT 'NOM_DE_MARQUE from MEDICAMENT',
    generic_fr          VARCHAR(250) NOT NULL COMMENT 'DENOMINATION_COMMUNE_INTERNATIONALE',
    name_ar             VARCHAR(300) NULL     COMMENT 'Arabic brand name (populated by normalization service)',
    generic_ar          VARCHAR(250) NULL     COMMENT 'Arabic INN (populated by normalization service)',

    -- Pre-computed search columns  ← THE SEARCH ENGINE USES THESE
    normalized_fr       VARCHAR(300) NOT NULL COMMENT 'LOWER + remove accents (é→e, ç→c …)',
    normalized_gen_fr   VARCHAR(250) NOT NULL COMMENT 'normalized generic FR',
    normalized_ar       VARCHAR(300) NULL     COMMENT 'remove tashkeel + unify alef variants',
    normalized_gen_ar   VARCHAR(250) NULL,

    -- Pharmaceutical data
    forme               VARCHAR(100) NULL,
    dosage              VARCHAR(300) NULL,
    conditionnement     VARCHAR(600) NULL,
    statut              VARCHAR(60)  NULL,

    created_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Full-text + prefix search indexes
CREATE INDEX idx_norm_fr     ON medicines(normalized_fr(100));
CREATE INDEX idx_norm_gen_fr ON medicines(normalized_gen_fr(100));
CREATE INDEX idx_norm_ar     ON medicines(normalized_ar(100));
CREATE INDEX idx_norm_gen_ar ON medicines(normalized_gen_ar(100));
CREATE INDEX idx_source_id   ON medicines(source_id);
CREATE INDEX idx_code        ON medicines(code);

-- Full-text indexes for LIKE '%…%' queries on large datasets
CREATE FULLTEXT INDEX ft_norm_fr ON medicines(normalized_fr, normalized_gen_fr);

-- ─────────────────────────────────────────────────────────
-- 2. PHARMACIES TABLE
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pharmacies (
    id           BIGINT       PRIMARY KEY AUTO_INCREMENT,
    name         VARCHAR(200) NOT NULL,
    wilaya       VARCHAR(100) NOT NULL,
    address      TEXT         NULL,
    latitude     DECIMAL(9,6) NULL,
    longitude    DECIMAL(9,6) NULL,
    phone        VARCHAR(30)  NULL,
    is_verified  BOOLEAN      DEFAULT FALSE,
    created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_pharmacy_wilaya ON pharmacies(wilaya);

-- ─────────────────────────────────────────────────────────
-- 3. DONATIONS TABLE  (medicine_id MANDATORY — no free text)
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS donations (
    id            BIGINT       PRIMARY KEY AUTO_INCREMENT,

    -- MANDATORY medicine reference — search uses medicines table, NOT this row's text
    medicine_id   BIGINT       NOT NULL,

    -- Donor info
    donor_phone   VARCHAR(30)  NOT NULL,
    wilaya        VARCHAR(100) NOT NULL,

    -- Pharmaceutical details
    dosage        VARCHAR(150) NULL,
    condition_val ENUM('new','used')                           NOT NULL DEFAULT 'new',
    form          ENUM('tablet','capsule','sachet','syrup',
                       'injection','cream','drops')            NULL,
    quantity      INT          NULL,
    expiry_month  TINYINT      NULL,
    expiry_year   SMALLINT     NULL,

    -- Images stored as JSON array of URLs/base64
    images        JSON         NULL,

    -- Donation flow
    donation_mode ENUM('direct','pharmacy')                    NOT NULL DEFAULT 'direct',
    pharmacy_id   BIGINT       NULL REFERENCES pharmacies(id),
    status        ENUM('available','pending_pharmacy','confirmed','expired','taken')
                               NOT NULL DEFAULT 'available',

    -- Audit
    created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_donation_medicine  FOREIGN KEY (medicine_id)  REFERENCES medicines(id),
    CONSTRAINT fk_donation_pharmacy  FOREIGN KEY (pharmacy_id)  REFERENCES pharmacies(id)
);

CREATE INDEX idx_donation_medicine  ON donations(medicine_id);
CREATE INDEX idx_donation_wilaya    ON donations(wilaya);
CREATE INDEX idx_donation_status    ON donations(status);
CREATE INDEX idx_donation_pharmacy  ON donations(pharmacy_id);
CREATE INDEX idx_donation_created   ON donations(created_at DESC);

-- ─────────────────────────────────────────────────────────
-- 4. MIGRATION: seed medicines from Medicament1 + Medicament2
-- ─────────────────────────────────────────────────────────
-- Run AFTER importing Medicament1.sql and Medicament2.sql into a staging table.
--
-- INSERT INTO medicines (source_id, num_enregistrement, code,
--     name_fr, generic_fr,
--     normalized_fr, normalized_gen_fr,
--     forme, dosage, conditionnement, statut)
-- SELECT
--     m.ID,
--     m.NUM_ENREGISTREMENT,
--     m.CODE,
--     m.NOM_DE_MARQUE,
--     m.DENOMINATION_COMMUNE_INTERNATIONALE,
--     -- normalizeFrench applied via MySQL expression:
--     LOWER(
--         REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
--         REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
--         m.NOM_DE_MARQUE,
--         'é','e'),'è','e'),'ê','e'),'ë','e'),
--         'à','a'),'â','a'),'ä','a'),
--         'î','i'),'ï','i'),
--         'ô','o'),'ö','o'),
--         'ù','u'),'û','u'),'ü','u'),
--         'ç','c'),'ñ','n')
--     )  AS normalized_fr,
--     LOWER(
--         REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
--         REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(
--         m.DENOMINATION_COMMUNE_INTERNATIONALE,
--         'é','e'),'è','e'),'ê','e'),'ë','e'),
--         'à','a'),'â','a'),'ä','a'),
--         'î','i'),'ï','i'),
--         'ô','o'),'ö','o'),
--         'ù','u'),'û','u'),'ü','u'),
--         'ç','c'),'ñ','n')
--     )  AS normalized_gen_fr,
--     m.FORME,
--     m.DOSAGE,
--     m.COND,
--     m.STATUT
-- FROM MEDICAMENT m
-- WHERE m.NOM_DE_MARQUE IS NOT NULL;

-- ─────────────────────────────────────────────────────────
-- 5. QR CODE VALIDATION TABLE (pharmacy flow)
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS qr_validations (
    id           BIGINT      PRIMARY KEY AUTO_INCREMENT,
    donation_id  BIGINT      NOT NULL REFERENCES donations(id),
    pharmacy_id  BIGINT      NOT NULL REFERENCES pharmacies(id),
    qr_token     VARCHAR(64) NOT NULL UNIQUE,
    scanned_at   TIMESTAMP   NULL,
    confirmed_by BIGINT      NULL COMMENT 'pharmacy user id',
    expires_at   TIMESTAMP   NOT NULL,
    created_at   TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_qr_token      (qr_token),
    INDEX idx_qr_donation   (donation_id),
    INDEX idx_qr_pharmacy   (pharmacy_id)
);
