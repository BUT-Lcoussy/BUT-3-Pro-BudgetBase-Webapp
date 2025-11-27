package _default

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (d *DefaultCrud[T, PT]) Create(ctx context.Context, pool *pgxpool.Pool) error {
	cols, vals := extractTagsAndValues(d.Target)
	if len(cols) == 0 {
		return errors.New("no db tags found")
	}

	placeholders := make([]string, len(cols))
	for i := range placeholders {
		placeholders[i] = fmt.Sprintf("$%d", i+1)
	}

	query := fmt.Sprintf(
		"INSERT INTO %s (%s) VALUES (%s) RETURNING *",
		d.Target.GetTableName(),
		strings.Join(cols, ", "),
		strings.Join(placeholders, ", "),
	)

	rows, err := pool.Query(ctx, query, vals...)
	if err != nil {
		return fmt.Errorf("insert failed: %w", err)
	}

	val, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[T])
	if err != nil {
		return fmt.Errorf("CollectRow error: %v", err)
	}

	d.Target = &val
	return nil
}
