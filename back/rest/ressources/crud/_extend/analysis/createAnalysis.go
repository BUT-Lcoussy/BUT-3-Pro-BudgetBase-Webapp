package analysis

import (
	"context"
	"fmt"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (e *AnalysisExtend) Create(ctx context.Context, pool *pgxpool.Pool, year string) error {
	if year == "" {
		return nil
	}

	query := `
		INSERT INTO budgetbase.analysis (year)
		VALUES ($1)
		RETURNING *;
	`

	row, err := pool.Query(ctx, query, year)
	if err != nil {
		return fmt.Errorf("insert analysis for year %s: %w", year, err)
	}

	*e.Target, err = pgx.CollectOneRow(row, pgx.RowToStructByName[models.Analysis])
	if err != nil {
		return fmt.Errorf("collect inserted analysis: %w", err)
	}
	return nil
}
