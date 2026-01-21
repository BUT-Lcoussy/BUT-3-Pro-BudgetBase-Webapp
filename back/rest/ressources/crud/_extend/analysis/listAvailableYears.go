package analysis

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

func ListAvailableYears(ctx context.Context, pool *pgxpool.Pool) ([]string, error) {
	query := `
		SELECT DISTINCT year 
		FROM budgetbase.analysis 
		ORDER BY year DESC
	`

	rows, err := pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query list years: %w", err)
	}
	defer rows.Close()

	var years []string
	for rows.Next() {
		var y string
		if err := rows.Scan(&y); err != nil {
			return nil, err
		}
		years = append(years, y)
	}

	return years, nil
}
func (e *AnalysisExtend) ListAvailableYears(ctx context.Context, pool *pgxpool.Pool) ([]string, error) {
	query := `
		SELECT DISTINCT year 
		FROM budgetbase.analysis 
		ORDER BY year DESC
	`

	rows, err := pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("query list years: %w", err)
	}
	defer rows.Close()

	var years []string
	for rows.Next() {
		var y string
		if err := rows.Scan(&y); err != nil {
			return nil, err
		}
		years = append(years, y)
	}

	return years, nil
}
