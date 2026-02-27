package operation

import (
	"context"
	"fmt"
	"log"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func extractFromCategId(oldCategoryId, newCategoryId string) (string, string, string, string) {
	oldParts := strings.SplitN(oldCategoryId, "/", 2)
	newParts := strings.SplitN(newCategoryId, "/", 2)

	if len(oldParts) != 2 || len(newParts) != 2 {
		return "", "", "", ""
	}

	return oldParts[0], oldParts[1], newParts[0], newParts[1]
}

type MovedOps struct {
	OldYear         string   `json:"old_year"`
	NewYear         string   `json:"new_year"`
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
	yearChangedQuery := `
		UPDATE budgetbase.operation
		SET year = $1
		WHERE id = $2
	`

	oldYear, oldCategory, newYear, newCategory := extractFromCategId(oldCategoryId, newCategoryId)
	yearChanged := oldYear != newYear

	movedOps := &MovedOps{
		OldYear:         oldYear,
		NewYear:         newYear,
		OldCategory:     oldCategory,
		NewCategory:     newCategory,
		SuccessfulOps:   []string{},
		UnsuccessfulOps: []string{},
	}

	_, err := pool.Exec(ctx, `
		INSERT INTO budgetbase.analysis (year)
		VALUES ($1)
		ON CONFLICT (year) DO NOTHING
	`, newYear)
	if err != nil {
		return nil, fmt.Errorf("failed to ensure target analysis year exists: %w", err)
	}

	_, err = pool.Exec(ctx, `
		INSERT INTO budgetbase.analysis_category (id, category, year)
		VALUES ($1, $2, $3)
		ON CONFLICT (id) DO NOTHING
	`, newCategoryId, newCategory, newYear)
	if err != nil {
		return nil, fmt.Errorf("failed to ensure target category exists: %w", err)
	}

	for _, opId := range opIds {
		batch.Queue(query, newCategoryId, opId, oldCategoryId)
		if yearChanged {
			batch.Queue(yearChangedQuery, newYear, opId)
		}
	}

	results := pool.SendBatch(ctx, batch)
	defer results.Close()

	opsPerItem := 1
	if yearChanged {
		opsPerItem = 2
	}

	for _, opId := range opIds {
		commandTag, err := results.Exec()
		if err != nil {
			return nil, fmt.Errorf("Move batch failed for %s: %w", opId, err)
		}

		if yearChanged {
			yearTag, err := results.Exec()
			if err != nil {
				return nil, fmt.Errorf("year update failed for %s: %w", opId, err)
			}
			if yearTag.RowsAffected() == 0 {
				log.Printf("Warning: year update affected 0 rows for op %s", opId)
			}
		}

		_ = opsPerItem

		if commandTag.RowsAffected() > 0 {
			movedOps.SuccessfulOps = append(movedOps.SuccessfulOps, opId)
		} else {
			movedOps.UnsuccessfulOps = append(movedOps.UnsuccessfulOps, opId)
			log.Printf("Impossible de recatégoriser : OpID %v introuvable", movedOps.UnsuccessfulOps)
		}
	}

	return movedOps, nil
}
