package operation

import (
	"context"
	"fmt"
	"log"
	"time"
	"workbench/budgetBase/rest/connect"

	"github.com/jackc/pgx/v5/pgxpool"
)

func deleteOpByOperation(id, op_type, type_id string) error {
	pool := connect.GetPool()
	_, err := pool.Query(context.Background(), fmt.Sprintf(`DELETE FROM budgetbase.%s WHERE %s = $1`, op_type, type_id), id)
	if err != nil {
		return fmt.Errorf("query error: %v", err)
	}
	return nil
}

func updateAnalysisTime(ctx context.Context, pool *pgxpool.Pool, year string) error {
	query := `
		UPDATE budgetbase.analysis
		SET updated_at = $1
		WHERE year = $2;
	`
	_, err := pool.Query(ctx, query, time.Now(), year)
	if err != nil {
		return fmt.Errorf("update analysis updated time %s: %w", time.Now(), err)
	}
	return nil
}

func (e *OperationExtend) Delete(ctx context.Context, pool *pgxpool.Pool, id string) error {
	if err := e.DefaultCrud.Get(ctx, pool, id); err != nil {
		return fmt.Errorf("default Get failed: %w", err)
	}
	_ = updateAnalysisTime(ctx, pool, e.Target.Year)
	query := `DELETE FROM budgetbase.operation WHERE id = $1`

	_, err := pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to execute delete (reset) query: %w", err)
	}
	log.Printf("Operation %s reset to category 'À Catégoriser' (Soft Delete)", id)

	return nil
}
