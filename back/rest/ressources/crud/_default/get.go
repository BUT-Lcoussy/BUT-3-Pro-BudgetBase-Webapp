package _default

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (d *DefaultCrud[T, PT]) Get(ctx context.Context, pool *pgxpool.Pool, id string) error {
	d.Target.SetID(id)

	query := fmt.Sprintf(
		"SELECT * FROM %s WHERE %s = $1",
		d.Target.GetTableName(),
		d.Target.GetPKColumn(),
	)

	rows, err := d.Pool.Query(ctx, query, id)
	if err != nil {
		return err
	}

	val, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[T])
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return fmt.Errorf("no analysis found: %w", err)
		}
		return fmt.Errorf("CollectRow error: %w", err)
	}

	d.Target = &val
	return nil
}
