package _default

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

func (d *DefaultCrud[T]) Delete(ctx context.Context, pool *pgxpool.Pool, id string) error {
	query := fmt.Sprintf(
		"DELETE FROM %s WHERE %s = $1",
		d.Target.GetTableName(),
		d.Target.GetPKColumn(),
	)

	_, err := pool.Exec(ctx, query, id)
	return err
}
