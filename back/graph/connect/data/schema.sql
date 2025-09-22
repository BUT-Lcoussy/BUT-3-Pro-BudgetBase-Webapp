-- =======================
-- Schema budgetbase
-- =======================
CREATE SCHEMA IF NOT EXISTS budgetbase;
SET search_path TO budgetbase;

-- =======================
-- Table EJ
-- =======================
CREATE TABLE IF NOT EXISTS ej (
    id BIGSERIAL PRIMARY KEY,
    numero_ej TEXT NOT NULL,
    date_creation DATE,
    etat TEXT,
    fournisseur TEXT,
    libelle TEXT,
    marche TEXT,
    invest BOOLEAN,
    ae NUMERIC,
    cp NUMERIC,
    reste_a_payer NUMERIC,
    ej_ht NUMERIC,
    ej_ttc NUMERIC,
    sf_ht NUMERIC,
    sf_ttc NUMERIC,
    fact_ht NUMERIC,
    fact_ttc NUMERIC,
    imputations_comptables TEXT,
    entites_bud TEXT,
    entites_bud_ss_montant TEXT,
    operations TEXT,
    ope_date_fin_paie DATE,
    codes_nacres TEXT,
    code_analytique TEXT
);

-- =======================
-- Table Mission
-- =======================
CREATE TABLE IF NOT EXISTS mission (
    id BIGSERIAL PRIMARY KEY,
    exercice INT NOT NULL,
    mission TEXT NOT NULL,
    libelle TEXT,
    motif TEXT,
    missionnaire TEXT,
    montant NUMERIC,
    date_debut TIMESTAMP,
    date_fin TIMESTAMP,
    crb TEXT,
    so TEXT,
    sous_so TEXT,
    operation TEXT,
    date_fin_paie DATE
);

-- =======================
-- Table Mission_EJ (liaison N-N)
-- =======================
CREATE TABLE IF NOT EXISTS mission_ej (
    mission_id BIGINT NOT NULL,
    ej_id BIGINT NOT NULL,
    PRIMARY KEY (mission_id, ej_id),
    CONSTRAINT fk_mission FOREIGN KEY (mission_id) REFERENCES mission(id) ON DELETE CASCADE,
    CONSTRAINT fk_ej FOREIGN KEY (ej_id) REFERENCES ej(id) ON DELETE CASCADE
);

