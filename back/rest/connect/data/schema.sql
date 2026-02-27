-- DROP TABLE IF EXISTS budgetbase.op_budget_entity CASCADE;
-- DROP TABLE IF EXISTS budgetbase.op_analysis_category CASCADE;
-- DROP TABLE IF EXISTS budgetbase.budget_entity CASCADE;
-- DROP TYPE  IF EXISTS budgetbase.be_crb CASCADE;
-- DROP TYPE  IF EXISTS budgetbase.be_so CASCADE;
-- DROP TYPE  IF EXISTS budgetbase.be_sub_so CASCADE;
-- DROP TYPE  IF EXISTS budgetbase.scan_categories CASCADE;
-- -- DROP TYPE  IF EXISTS budgetbase.user_role CASCADE;

-- DROP TABLE IF EXISTS budgetbase.mission_ej CASCADE;
-- DROP TABLE IF EXISTS budgetbase.analysis_category CASCADE;
-- DROP TABLE IF EXISTS budgetbase.analysis CASCADE;
-- DROP TABLE IF EXISTS budgetbase.operation CASCADE;
-- DROP TABLE IF EXISTS budgetbase.mission CASCADE;
-- DROP TABLE IF EXISTS budgetbase.ej CASCADE;
-- -- DROP TABLE IF EXISTS budgetbase.users CASCADE;

-- =======================
-- Schema budgetbase
-- =======================
CREATE SCHEMA IF NOT EXISTS budgetbase;
SET search_path TO budgetbase;

-- =======================
-- Enums Be_Crb, Be_So, Be_Sub_So, Scan_Categories
-- =======================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'be_crb') THEN
        CREATE TYPE be_crb AS ENUM ();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'be_so') THEN
        CREATE TYPE be_so AS ENUM ();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'be_sub_so') THEN
        CREATE TYPE be_sub_so AS ENUM ();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'scan_categories') THEN
        CREATE TYPE scan_categories AS ENUM (
            'À Catégoriser',
            'Autre', 
            'Déplacements - Location véhicule', 
            'Déplacements - Train', 
            'Formations et Inscriptions', 
            'Fournitures de bureau', 
            'Hébergement - Hôtel', 
            'Impression et Communication', 
            'Licences et Logiciels', 
            'Livres et Documentation', 
            'Maintenance et Travaux', 
            'Matériel informatique', 
            'Mobilier et Aménagement', 
            'Restauration', 
            'Événements et Colloques', 
            'Déplacements - Etudiants', 
            'Missions - Enseignants'
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('admin', 'member', 'guest');
    END IF;
END
$$;

-- =======================
-- Table Users (Application)
-- =======================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    email TEXT,
    role user_role NOT NULL DEFAULT 'guest',
    created_at TIMESTAMP DEFAULT NOW()
);

-- =======================
-- Table EJ
-- =======================
CREATE TABLE IF NOT EXISTS ej (
    numero_ej TEXT PRIMARY KEY,
    date_creation TEXT,
    etat TEXT,
    fournisseur TEXT,
    libelle TEXT,
    liste_de_dates TEXT[],
    marche TEXT,
    invest TEXT,
    ae TEXT,
    cp TEXT,
    reste_a_payer TEXT,
    ej_ht TEXT,
    ej_ttc TEXT,
    sf_ht TEXT,
    sf_ttc TEXT,
    fact_ht TEXT,
    fact_ttc TEXT,
    imputations_comptables TEXT,
    operations TEXT,
    ope_date_fin_paie TEXT,
    codes_nacres TEXT,
    code_analytique TEXT
);

-- =======================
-- Table Mission
-- =======================
CREATE TABLE IF NOT EXISTS mission (
    exercice TEXT NOT NULL,
    mission TEXT NOT NULL,
    id TEXT GENERATED ALWAYS AS (mission || '-' || exercice) STORED UNIQUE,
    libelle TEXT,
    motif TEXT,
    liste_de_dates TEXT[],
    missionnaire TEXT,
    montant TEXT,
    date_debut TEXT,
    date_fin TEXT,
    operation TEXT,
    date_fin_paie TEXT,
    PRIMARY KEY (exercice, mission)
);

-- =======================
-- Table Operation
-- =======================
CREATE TABLE IF NOT EXISTS operation (
    ej_id TEXT, 
    mission_id TEXT,
    id TEXT GENERATED ALWAYS AS (COALESCE(ej_id, mission_id)) STORED,
    type TEXT GENERATED ALWAYS AS (
        CASE 
            WHEN ej_id IS NOT NULL THEN 'ej' 
            WHEN mission_id IS NOT NULL THEN 'mission' 
        END
    ) STORED,
    type_id TEXT GENERATED ALWAYS AS (
        CASE 
            WHEN ej_id IS NOT NULL THEN 'numero_ej' 
            WHEN mission_id IS NOT NULL THEN 'id' 
        END
    ) STORED,

    ae NUMERIC DEFAULT 0,
    year TEXT NOT NULL,

    PRIMARY KEY (id),
    CONSTRAINT fk_ej FOREIGN KEY (ej_id) REFERENCES ej(numero_ej) ON DELETE CASCADE,
    CONSTRAINT fk_mission FOREIGN KEY (mission_id) REFERENCES mission(id) ON DELETE CASCADE,
    CONSTRAINT ck_ej_or_mission CHECK (
        (ej_id IS NOT NULL AND mission_id IS NULL) OR 
        (ej_id IS NULL AND mission_id IS NOT NULL)
    )
);

-- =======================
-- Table Budget_Entity
-- =======================
CREATE TABLE IF NOT EXISTS budget_entity (
    id TEXT PRIMARY KEY,
    crb be_crb NOT NULL,
    so be_so NOT NULL,
    sub_so be_sub_so NOT NULL
);

-- =======================
-- Table Analysis
-- =======================
CREATE TABLE IF NOT EXISTS analysis (
    year TEXT PRIMARY KEY,
    updated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- =======================
-- Table Analysis_Category
-- =======================
CREATE TABLE IF NOT EXISTS analysis_category (
    id TEXT PRIMARY KEY,
    year TEXT NOT NULL REFERENCES analysis(year) ON DELETE CASCADE,
    category scan_categories NOT NULL,
    operation_nb NUMERIC DEFAULT 0,
    total_ae NUMERIC DEFAULT 0,
    UNIQUE (year, category)
);

-- =======================
-- Table Mission_EJ (liaison N-N)
-- =======================
CREATE TABLE IF NOT EXISTS mission_ej (
    mission_id TEXT NOT NULL,
    ej_id TEXT NOT NULL,
    PRIMARY KEY (mission_id, ej_id),
    CONSTRAINT fk_mission FOREIGN KEY (mission_id) REFERENCES mission(id) ON DELETE CASCADE,
    CONSTRAINT fk_ej FOREIGN KEY (ej_id) REFERENCES ej(numero_ej) ON DELETE CASCADE
);

-- =======================
-- Table Op_Budget_Entity (liaison N-N)
-- =======================
CREATE TABLE IF NOT EXISTS op_budget_entity (
    be_id TEXT NOT NULL,
    op_id TEXT NOT NULL,
    ae NUMERIC DEFAULT 0,
    PRIMARY KEY (be_id, op_id),
    CONSTRAINT fk_be FOREIGN KEY (be_id) REFERENCES budget_entity(id) ON DELETE CASCADE,
    CONSTRAINT fk_op FOREIGN KEY (op_id) REFERENCES operation(id) ON DELETE CASCADE
);

-- =======================
-- Table Op_Analysis_Category (liaison N-N)
-- =======================
CREATE TABLE IF NOT EXISTS op_analysis_category (
    ac_id TEXT NOT NULL,
    op_id TEXT NOT NULL,
    PRIMARY KEY (ac_id, op_id),
    CONSTRAINT fk_ac FOREIGN KEY (ac_id) REFERENCES analysis_category(id) ON DELETE CASCADE,
    CONSTRAINT fk_op FOREIGN KEY (op_id) REFERENCES operation(id) ON DELETE CASCADE
);

-- =======================
-- Trigger Ej Into Operation
-- =======================
CREATE OR REPLACE FUNCTION insert_operation_from_ej()
RETURNS TRIGGER AS $$
DECLARE
    computed_year TEXT;
    ae_numeric NUMERIC;
BEGIN
    computed_year := COALESCE(
        (SELECT MIN(EXTRACT(YEAR FROM to_date(d,'DD/MM/YYYY')))::TEXT
         FROM unnest(NEW.liste_de_dates) AS d),
        EXTRACT(YEAR FROM to_date(NEW.date_creation,'DD/MM/YYYY'))::TEXT
    );
    ae_numeric := CASE 
        WHEN NEW.ae IS NULL OR trim(NEW.ae) = '' THEN 0 
        ELSE replace(replace(trim(NEW.ae), ' ', ''), ',', '.')::numeric 
    END;

    INSERT INTO budgetbase.operation (ej_id, ae, year)
    VALUES (NEW.numero_ej, ae_numeric, computed_year);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO
$$BEGIN
    CREATE TRIGGER trg_operation_from_ej
    AFTER INSERT ON budgetbase.ej
    FOR EACH ROW
    EXECUTE FUNCTION insert_operation_from_ej();
EXCEPTION
    WHEN duplicate_object THEN
        NULL;
END;$$;

-- =======================
-- Trigger Mission Into Operation
-- =======================
CREATE OR REPLACE FUNCTION insert_operation_from_mission()
RETURNS TRIGGER AS $$
DECLARE
    computed_year TEXT;
    ae_numeric NUMERIC;

BEGIN
    computed_year := COALESCE(
        (SELECT MIN(EXTRACT(YEAR FROM to_date(d,'DD/MM/YYYY')))::TEXT
         FROM unnest(NEW.liste_de_dates) AS d),
        NEW.exercice
    );
    ae_numeric := CASE 
        WHEN NEW.montant IS NULL OR trim(NEW.montant) = '' THEN 0 
        ELSE replace(replace(trim(NEW.montant), ' ', ''), ',', '.')::numeric 
    END;

    INSERT INTO budgetbase.operation (mission_id, ae, year)
    VALUES (NEW.id, ae_numeric, computed_year);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO
$$BEGIN
    CREATE TRIGGER trg_operation_from_mission
    AFTER INSERT ON budgetbase.mission
    FOR EACH ROW
    EXECUTE FUNCTION insert_operation_from_mission();
EXCEPTION
    WHEN duplicate_object THEN
        NULL;
END;$$;

-- =======================
-- Trigger Operation Linked To Category "À Catégoriser"
-- =======================
CREATE OR REPLACE FUNCTION manage_operation_lifecycle()
RETURNS TRIGGER AS $$
DECLARE
    target_category_id TEXT;
BEGIN
    IF (TG_OP = 'INSERT') THEN
        target_category_id := NEW.year || '/À Catégoriser';

        INSERT INTO budgetbase.op_analysis_category (ac_id, op_id)
        VALUES (target_category_id, NEW.id)
        ON CONFLICT (ac_id, op_id) DO NOTHING;
        
        RETURN NEW;
    END IF;
    IF (TG_OP = 'DELETE') THEN
        target_category_id := OLD.year || '/À Catégoriser';

        DELETE FROM budgetbase.op_analysis_category WHERE op_id = OLD.id;

        INSERT INTO budgetbase.op_analysis_category (ac_id, op_id)
        VALUES (target_category_id, OLD.id)
        ON CONFLICT (ac_id, op_id) DO NOTHING;

        RETURN NULL; 
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
    CREATE TRIGGER trg_lifecycle_insert
    AFTER INSERT ON budgetbase.operation
    FOR EACH ROW
    EXECUTE FUNCTION budgetbase.manage_operation_lifecycle();
    CREATE TRIGGER trg_lifecycle_delete
    BEFORE DELETE ON budgetbase.operation
    FOR EACH ROW
    EXECUTE FUNCTION budgetbase.manage_operation_lifecycle();    
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- =======================
-- Trigger Analysis From Operation
-- =======================
CREATE OR REPLACE FUNCTION insert_analysis_from_operation()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO budgetbase.analysis (year)
    VALUES (NEW.year)
    ON CONFLICT (year) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO
$$BEGIN
    CREATE TRIGGER trg_analysis_from_operation
    AFTER INSERT ON budgetbase.operation
    FOR EACH ROW
    EXECUTE FUNCTION insert_analysis_from_operation();
EXCEPTION
    WHEN duplicate_object THEN
        NULL;
END;$$;

-- =======================
-- Trigger Categories From Analysis
-- =======================
CREATE OR REPLACE FUNCTION insert_analysis_with_categories()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO budgetbase.analysis_category (id, year, category, operation_nb, total_ae)
    SELECT 
        NEW.year || '/' || categ AS id,
        NEW.year, 
        categ, 
        0, 
        0
    FROM unnest(enum_range(NULL::budgetbase.scan_categories)) AS categ;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO
$$BEGIN
    CREATE TRIGGER trg_fill_categories
    AFTER INSERT ON budgetbase.analysis
    FOR EACH ROW
    EXECUTE FUNCTION insert_analysis_with_categories();
EXCEPTION
    WHEN duplicate_object THEN
        NULL;
END;$$;

-- =======================
-- Trigger Update Analysis Category Stats
-- =======================
CREATE OR REPLACE FUNCTION update_stats_from_op_category_link()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE' OR TG_OP = 'UPDATE') THEN
        UPDATE budgetbase.analysis_category ac
        SET 
            operation_nb = (SELECT COUNT(*) FROM budgetbase.op_analysis_category WHERE ac_id = OLD.ac_id),
            total_ae     = (
                SELECT COALESCE(SUM(op.ae), 0)
                FROM budgetbase.op_analysis_category link
                JOIN budgetbase.operation op ON link.op_id = op.id
                WHERE link.ac_id = OLD.ac_id
            )
        WHERE ac.id = OLD.ac_id;
    END IF;

    IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
        UPDATE budgetbase.analysis_category ac
        SET 
            operation_nb = (SELECT COUNT(*) FROM budgetbase.op_analysis_category WHERE ac_id = NEW.ac_id),
            total_ae     = (
                SELECT COALESCE(SUM(op.ae), 0)
                FROM budgetbase.op_analysis_category link
                JOIN budgetbase.operation op ON link.op_id = op.id
                WHERE link.ac_id = NEW.ac_id
            )
        WHERE ac.id = NEW.ac_id;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DO
$$BEGIN
    CREATE TRIGGER trg_update_category_stats
    AFTER INSERT OR DELETE OR UPDATE ON budgetbase.op_analysis_category
    FOR EACH ROW
    EXECUTE FUNCTION update_stats_from_op_category_link();
EXCEPTION
    WHEN duplicate_object THEN
        NULL;
END;$$;

-- ==============================================
-- Trigger Format Mission Id On Upload
-- ==============================================
-- =======================
-- Trigger Id To Mission Id (mission_ej)
-- =======================
CREATE OR REPLACE FUNCTION format_id_to_mission_id()
RETURNS TRIGGER AS $$
BEGIN
    SELECT id INTO NEW.mission_id
    FROM budgetbase.mission
    WHERE mission = NEW.mission_id
    LIMIT 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$BEGIN
    CREATE TRIGGER trg_id_to_mission_id
    BEFORE INSERT ON budgetbase.mission_ej
    FOR EACH ROW EXECUTE FUNCTION format_id_to_mission_id();
EXCEPTION WHEN duplicate_object THEN NULL;
END;$$;

-- =======================
-- Trigger Id To Operation Id (op_budget_entity)
-- =======================
CREATE OR REPLACE FUNCTION format_id_to_operation_id()
RETURNS TRIGGER AS $$
DECLARE
    raw_id   TEXT;
    resolved TEXT;
BEGIN
    raw_id := NEW.op_id;
    SELECT id INTO resolved
    FROM budgetbase.operation
    WHERE ej_id = raw_id
    LIMIT 1;

    IF resolved IS NULL THEN
        SELECT o.id INTO resolved
        FROM budgetbase.operation o
        JOIN budgetbase.mission m ON o.mission_id = m.id
        WHERE m.mission = raw_id
        LIMIT 1;
    END IF;

    NEW.op_id := resolved;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$BEGIN
    CREATE TRIGGER trg_id_to_operation_id
    BEFORE INSERT ON budgetbase.op_budget_entity
    FOR EACH ROW EXECUTE FUNCTION format_id_to_operation_id();
EXCEPTION WHEN duplicate_object THEN NULL;
END;$$;