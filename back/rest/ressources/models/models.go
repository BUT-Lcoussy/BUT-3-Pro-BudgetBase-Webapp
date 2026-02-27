package models

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
)

type Model interface {
	GetTableName() string
	GetStructName() string
	GetPKColumn() string
	GetID() string
	SetID(id string)
	SetCrud(crud ModelCrud)
	Crud() ModelCrud
}

type ModelCrud interface {
	Create(ctx context.Context, pool *pgxpool.Pool) error
	Update(ctx context.Context, pool *pgxpool.Pool, model Model) error
	Get(ctx context.Context, pool *pgxpool.Pool, id string) error
	List(ctx context.Context, pool *pgxpool.Pool) ([]Model, error)
	Delete(ctx context.Context, pool *pgxpool.Pool, id string) error
}

type Ej struct {
	NumeroEj         string   `json:"numero_ej" db:"numero_ej"`
	DateCreation     string   `json:"date_creation" db:"date_creation"`
	Etat             string   `json:"etat" db:"etat"`
	Fournisseur      string   `json:"fournisseur" db:"fournisseur"`
	Libelle          string   `json:"libelle" db:"libelle"`
	ListeDeDates     []string `json:"liste_de_dates" db:"liste_de_dates"`
	Marche           string   `json:"marche" db:"marche"`
	Invest           string   `json:"invest" db:"invest"`
	Ae               float64  `json:"ae" db:"ae"`
	Cp               string   `json:"cp" db:"cp"`
	ResteAPayer      string   `json:"reste_a_payer" db:"reste_a_payer"`
	EjHT             string   `json:"ej_ht" db:"ej_ht"`
	EjTTC            string   `json:"ej_ttc" db:"ej_ttc"`
	SfHT             string   `json:"sf_ht" db:"sf_ht"`
	SfTTC            string   `json:"sf_ttc" db:"sf_ttc"`
	FactHT           string   `json:"fact_ht" db:"fact_ht"`
	FactTTC          string   `json:"fact_ttc" db:"fact_ttc"`
	ImputationsCompt string   `json:"imputations_comptables" db:"imputations_comptables"`
	Operations       string   `json:"operations" db:"operations"`
	OpeDateFinPaie   string   `json:"ope_date_fin_paie" db:"ope_date_fin_paie"`
	CodesNacres      string   `json:"codes_nacres" db:"codes_nacres"`
	CodeAnalytique   string   `json:"code_analytique" db:"code_analytique"`
}

type Mission struct {
	Exercice     string   `json:"exercice" db:"exercice"`
	Mission      string   `json:"mission" db:"mission"`
	ID           string   `json:"id" db:"id"`
	Libelle      string   `json:"libelle" db:"libelle"`
	Motif        string   `json:"motif" db:"motif"`
	ListeDeDates []string `json:"liste_de_dates" db:"liste_de_dates"`
	Missionnaire string   `json:"missionnaire" db:"missionnaire"`
	Montant      float64  `json:"montant" db:"montant"`
	DateDebut    string   `json:"date_debut" db:"date_debut"`
	DateFin      string   `json:"date_fin" db:"date_fin"`
	Operation    string   `json:"operation" db:"operation"`
	DateFinPaie  string   `json:"date_fin_paie" db:"date_fin_paie"`
}

type OperationLink interface{}

type AnalysisCategory struct {
	ID          string  `json:"id" db:"id"`
	Year        string  `json:"year" db:"year"`
	Category    string  `json:"category" db:"category"`
	OperationNb int64   `json:"operation_nb" db:"operation_nb"`
	TotalAE     float64 `json:"total_ae" db:"total_ae"`
}

type MissionEj struct {
	MissionID string `json:"mission_id" db:"mission_id"`
	EjID      string `json:"ej_id" db:"ej_id"`
}

type OpBudgetEntity struct {
	BeID         string        `json:"be_id" db:"be_id"`
	OpID         string        `json:"op_id" db:"op_id"`
	Ae           float64       `json:"ae" db:"ae"`
	BudgetEntity *BudgetEntity `json:"budget_entity" db:"-"`
}

type OpAnalysisCategory struct {
	AcID             string            `json:"ac_id" db:"ac_id"`
	OpID             string            `json:"op_id" db:"op_id"`
	AnalysisCategory *AnalysisCategory `json:"analysis_category" db:"-"`
}
