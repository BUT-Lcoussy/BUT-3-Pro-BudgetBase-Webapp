-- =======================
-- Schema budgetbase
-- =======================
CREATE SCHEMA IF NOT EXISTS budgetbase;
SET search_path TO budgetbase;

-- =======================
-- Table EJ
-- =======================
CREATE TABLE IF NOT EXISTS ej (
    -- id BIGSERIAL PRIMARY KEY,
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
    entites_bud TEXT,
    entites_bud_ss_montant TEXT,
    operations TEXT,
    ope_date_fin_paie TEXT,
    codes_nacres TEXT,
    code_analytique TEXT
);

-- =======================
-- Table Mission
-- =======================
CREATE TABLE IF NOT EXISTS mission (
    -- id BIGSERIAL PRIMARY KEY,
    exercice TEXT NOT NULL,
    mission TEXT PRIMARY KEY,
    libelle TEXT,
    motif TEXT,
    liste_de_dates TEXT[],
    missionnaire TEXT,
    montant TEXT,
    date_debut TEXT,
    date_fin TEXT,
    crb TEXT,
    so TEXT,
    sous_so TEXT,
    operation TEXT,
    date_fin_paie TEXT
);

-- =======================
-- Table Mission_EJ (liaison N-N)
-- =======================
CREATE TABLE IF NOT EXISTS mission_ej (
    mission_id TEXT NOT NULL,
    ej_id TEXT NOT NULL,
    PRIMARY KEY (mission_id, ej_id),
    CONSTRAINT fk_mission FOREIGN KEY (mission_id) REFERENCES mission(mission) ON DELETE CASCADE,
    CONSTRAINT fk_ej FOREIGN KEY (ej_id) REFERENCES ej(numero_ej) ON DELETE CASCADE
);

