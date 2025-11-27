package operation

import (
	"context"
	"workbench/budgetBase/grpcClient"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (e *OperationExtend) LinkToCategory(ctx context.Context, pool *pgxpool.Pool, opIds grpcClient.OpIdsByCategory) error {
	batch := &pgx.Batch{}

	query := `
		INSERT INTO budgetbase.op_analysis_category (ac_id, op_id)
		VALUES ($1, $2)
	`

	for _, opId := range opIds.OpIds {
		batch.Queue(query, opIds.CategoryId, opId)
	}

	results := pool.SendBatch(ctx, batch)
	defer results.Close()

	for range opIds.OpIds {
		_, err := results.Exec()
		if err != nil {
			return err
		}
	}

	return nil

}
