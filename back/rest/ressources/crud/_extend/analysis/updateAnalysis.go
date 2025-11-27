package analysis

import (
	"context"
	"fmt"
	"time"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func updateAnalysisTime(ctx context.Context, pool *pgxpool.Pool, year string) (time.Time, error) {
	query := `
		UPDATE budgetbase.analysis
		SET updated_at = $1
		WHERE year = $2
		RETURNING *;
	`
	row, err := pool.Query(ctx, query, time.Now(), year)
	if err != nil {
		return time.Time{}, fmt.Errorf("update analysis updated time %s: %w", time.Now(), err)
	}

	updatedAnalysis, err := pgx.CollectOneRow(row, pgx.RowToStructByName[models.Analysis])
	if err != nil {
		return time.Time{}, fmt.Errorf("collect updated analysis category: %w", err)
	}
	return updatedAnalysis.UpdatedAt, nil
}

func updateAnalysisCategories(ctx context.Context, pool *pgxpool.Pool, analysis *models.Analysis) error {
	if analysis.Categories == nil || len(*analysis.Categories) == 0 {
		return nil
	}

	for _, ac := range *analysis.Categories {
		query := `
			UPDATE budgetbase.analysis_category
			SET operation_nb = $1,
				total_ae = $2
			WHERE year = $3 AND category = $4
			RETURNING *;
		`
		row, err := pool.Query(ctx, query, ac.OperationNb, ac.TotalAE, ac.Year, ac.Category)
		if err != nil {
			return fmt.Errorf("update analysis category %s: %w", ac.Category, err)
		}

		ac, err = pgx.CollectOneRow(row, pgx.RowToStructByName[models.AnalysisCategory])
		if err != nil {
			return fmt.Errorf("collect updated analysis category: %w", err)
		}
	}

	return nil
}

func (e *AnalysisExtend) Update(ctx context.Context, pool *pgxpool.Pool, analysis *models.Analysis) error {
	var err error

	if e.Target.UpdatedAt, err = updateAnalysisTime(ctx, pool, analysis.Year); err != nil {
		return fmt.Errorf("update analysis update time failed: %w", err)
	}

	if err := updateAnalysisCategories(ctx, pool, analysis); err != nil {
		return fmt.Errorf("update analysis categories failed: %w", err)
	}

	return nil
}
