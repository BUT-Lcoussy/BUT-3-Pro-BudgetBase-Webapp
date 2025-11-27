package operation

import (
	"context"
	"fmt"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (e *OperationExtend) List(ctx context.Context, pool *pgxpool.Pool) ([]*models.Operation, error) {
	opSlice, err := e.DefaultCrud.List(ctx, pool)
	if err != nil {
		return nil, fmt.Errorf("default Get failed: %w", err)
	}

	ids := make([]string, len(opSlice))
	for i, op := range opSlice {
		ids[i] = op.ID
	}

	var ops []*models.Operation

	for _, id := range ids {
		var op models.Operation
		if err := e.Get(ctx, pool, id); err != nil {
			fmt.Printf("erreur GetOperation(%s): %v\n", id, err)
			continue
		}
		ops = append(ops, &op)
	}

	return ops, nil

}

func (e *OperationExtend) ListByDate(ctx context.Context, pool *pgxpool.Pool, year string) ([]*models.Operation, error) {
	query := `
		SELECT id
		FROM budgetbase.operation
		WHERE year = $1
	`

	rows, err := pool.Query(ctx, query, year)
	if err != nil {
		return nil, fmt.Errorf("query list by date: %w", err)
	}
	defer rows.Close()

	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, fmt.Errorf("collect id rows: %w", err)
	}

	var ops []*models.Operation

	for _, id := range ids {
		if err := e.Get(ctx, pool, id); err != nil {
			fmt.Printf("erreur GetOperation(%s): %v\n", id, err)
			continue
		}
		ops = append(ops, e.Target)
	}

	return ops, nil
}

func (e *OperationExtend) ListByCategoryAndBudgetEntities(ctx context.Context, pool *pgxpool.Pool, year string, category string, bes []string) ([]*models.Operation, error) {
	var query string
	var rows pgx.Rows
	var err error
	ac_id := fmt.Sprintf("%s/%s", year, category)
	if len(bes) > 0 {
		query = `
			SELECT DISTINCT op.id
			FROM budgetbase.operation op
			JOIN budgetbase.op_budget_entity opbe on opbe.op_id = op.id
			JOIN budgetbase.op_analysis_category opac on opac.op_id = op.id
			WHERE opac.ac_id = $1 and opbe.be_id = ANY($2);
		`
		rows, err = pool.Query(ctx, query, ac_id, bes)
		if err != nil {
			return nil, fmt.Errorf("query list by category %s and budget entities %s: %w", category, bes, err)
		}
		defer rows.Close()
	} else {
		query = `
			SELECT op.id
			FROM budgetbase.operation op
			JOIN budgetbase.op_analysis_category opac on opac.op_id = op.id
			WHERE opac.ac_id = $1;
		`
		rows, err = pool.Query(ctx, query, ac_id)
		if err != nil {
			return nil, fmt.Errorf("query list by category %s: %w", category, err)
		}
		defer rows.Close()
	}

	ids, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, fmt.Errorf("collect id rows: %w", err)
	}

	var ops []*models.Operation

	for _, id := range ids {
		if err := e.Get(ctx, pool, id); err != nil {
			fmt.Printf("erreur GetOperation(%s): %v\n", id, err)
			continue
		}
		ops = append(ops, e.Target)
	}

	return ops, nil
}
