package _default

import (
	"context"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (d *DefaultCrud[T, PT]) Update(ctx context.Context, pool *pgxpool.Pool, model PT) error {
	table := model.GetTableName()
	pkCol := model.GetPKColumn()
	pkVal := model.GetID()

	cols, vals := extractTagsAndValues(model)

	setParts := []string{}
	args := []interface{}{}
	index := 1

	for i, col := range cols {
		if col == pkCol {
			continue
		}
		setParts = append(setParts, fmt.Sprintf("%s = $%d", col, index))
		args = append(args, vals[i])
		index++
	}

	args = append(args, pkVal)
	pkPlaceholder := fmt.Sprintf("$%d", len(args))

	query := fmt.Sprintf(
		"UPDATE %s SET %s WHERE %s = %s RETURNING *",
		table,
		strings.Join(setParts, ", "),
		pkCol,
		pkPlaceholder,
	)

	rows, err := pool.Query(ctx, query, args...)
	if err != nil {
		return fmt.Errorf("update failed: %w", err)
	}

	val, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[T])
	if err != nil {
		return fmt.Errorf("CollectRow error: %v", err)
	}

	d.Target = &val
	return nil
}
