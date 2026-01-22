package operation

import (
	"context"
	"fmt"
	"log"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func extractFromCategId(oldCategoryId, newCategoryId string) (string, string, string) {
	oldParts := strings.SplitN(oldCategoryId, "/", 2)
	newParts := strings.SplitN(newCategoryId, "/", 2)

	if len(oldParts) != 2 || len(newParts) != 2 {
		return "", "", ""
	}

	return oldParts[0], oldParts[1], newParts[1]
}

type MovedOps struct {
	Year            string   `json:"year"`
	OldCategory     string   `json:"old_category"`
	NewCategory     string   `json:"new_category"`
	SuccessfulOps   []string `json:"successful_ops"`
	UnsuccessfulOps []string `json:"unsuccessful_ops"`
}

func (e *OperationExtend) MoveOperations(ctx context.Context, pool *pgxpool.Pool, opIds []string, oldCategoryId, newCategoryId string) (*MovedOps, error) {
	batch := &pgx.Batch{}

	query := `
		UPDATE budgetbase.op_analysis_category
		SET ac_id = $1
		WHERE op_id = $2 AND ac_id = $3
	`

	for _, opId := range opIds {
		batch.Queue(query, newCategoryId, opId, oldCategoryId)
	}

	results := pool.SendBatch(ctx, batch)
	defer results.Close()

	year, newCategory, oldCategory := extractFromCategId(oldCategoryId, newCategoryId)

	movedOps := &MovedOps{
		Year:            year,
		OldCategory:     oldCategory,
		NewCategory:     newCategory,
		SuccessfulOps:   []string{},
		UnsuccessfulOps: []string{},
	}

	for _, opId := range opIds {
		commandTag, err := results.Exec()
		if err != nil {
			return nil, fmt.Errorf("Move batch failed for %s: %w", opId, err)
		}
		if commandTag.RowsAffected() == 0 {
		}
		if commandTag.RowsAffected() > 0 {
			movedOps.SuccessfulOps = append(movedOps.SuccessfulOps, opId)
		} else {
			movedOps.UnsuccessfulOps = append(movedOps.UnsuccessfulOps, opId)
			log.Printf("Impossible de recatégoriser : OpID %v introuvable", movedOps.UnsuccessfulOps)
		}
	}

	return movedOps, nil
}
