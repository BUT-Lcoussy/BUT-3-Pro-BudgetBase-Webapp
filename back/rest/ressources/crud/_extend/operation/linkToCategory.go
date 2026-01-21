package operation

import (
	"context"
	"log"
	"workbench/budgetBase/grpcClient"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (e *OperationExtend) LinkToCategory(ctx context.Context, pool *pgxpool.Pool, opIds grpcClient.OpIdsByCategory) error {
	batch := &pgx.Batch{}

	query := `
		UPDATE budgetbase.op_analysis_category
        SET ac_id = $1
        WHERE op_id = $2
	`
	// query := `
	// 	INSERT INTO budgetbase.op_analysis_category (ac_id, op_id)
	// 	VALUES ($1, $2)
	// 	ON CONFLICT (ac_id, op_id) DO NOTHING
	// `

	for _, opId := range opIds.OpIds {
		batch.Queue(query, opIds.CategoryId, opId)
	}

	results := pool.SendBatch(ctx, batch)
	defer results.Close()

	for i := 0; i < len(opIds.OpIds); i++ {
		commandTag, err := results.Exec()
		if err != nil {
			return err
		}
		if commandTag.RowsAffected() == 0 {
			missingOpId := opIds.OpIds[i]
			log.Printf("Impossible de recatégoriser : OpID %v introuvable (pas de lien existant)", missingOpId)
		}
	}

	return nil

}
