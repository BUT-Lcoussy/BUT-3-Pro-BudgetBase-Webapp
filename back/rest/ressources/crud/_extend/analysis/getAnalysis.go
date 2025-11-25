package analysis

import (
	"context"
	"fmt"
	"workbench/budgetBase/rest/connect"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type AnalysisAcjoinedAc struct {
	AcID        int64   `db:"ac_id"`
	OpID        string  `db:"op_id"`
	ID          int64   `db:"id"`
	Year        string  `db:"year"`
	Category    string  `db:"category"`
	OperationNb int64   `db:"operation_nb"`
	TotalAE     float64 `db:"total_ae"`
}

func getAnalysisCategoryByAnalysis(analysis *models.Analysis) error {
	pool := connect.GetPool()
	rows, err := pool.Query(
		context.Background(),
		`SELECT *
		 FROM budgetbase.analysis_category ac
		 WHERE ac.year = $1`,
		analysis.Year,
	)
	if err != nil {
		return fmt.Errorf("query analysis category: %w", err)
	}
	defer rows.Close()

	acRows, err := pgx.CollectRows(rows, pgx.RowToStructByName[AnalysisAcjoinedAc])
	if err != nil {
		return fmt.Errorf("CollectRows Ac: %w", err)
	}

	var resultAc []models.AnalysisCategory
	for _, r := range acRows {
		resultAc = append(resultAc, models.AnalysisCategory{
			ID:          r.ID,
			Year:        r.Year,
			Category:    r.Category,
			OperationNb: r.OperationNb,
			TotalAE:     r.TotalAE,
		})
	}

	if len(resultAc) > 0 {
		analysis.Categories = &resultAc
	}
	return nil
}

func (e *AnalysisExtend) Get(ctx context.Context, pool *pgxpool.Pool, year string) error {
	if err := e.DefaultCrud.Get(ctx, pool, year); err != nil {
		return fmt.Errorf("default Get failed: %w", err)
	}
	return getAnalysisCategoryByAnalysis(e.Target)
}
