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
	return opSlice, nil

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
		var op models.Operation
		if err := e.Get(ctx, pool, id); err != nil {
			fmt.Printf("erreur GetOperation(%s): %v\n", id, err)
			continue
		}
		ops = append(ops, &op)
	}

	return ops, nil
}
