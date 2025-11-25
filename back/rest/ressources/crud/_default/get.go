package _default

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (d *DefaultCrud[T]) Get(ctx context.Context, pool *pgxpool.Pool, id string) error {
	d.Target.SetID(id)

	query := fmt.Sprintf(
		"SELECT * FROM %s WHERE %s = $1",
		d.Target.GetTableName(),
		d.Target.GetPKColumn(),
	)

	rows, err := pool.Query(ctx, query, id)
	if err != nil {
		return err
	}

	d.Target, err = pgx.CollectOneRow(rows, pgx.RowToStructByName[T])
	if err != nil {
		return fmt.Errorf("CollectRow error: %v", err)
	}

	return err
}
