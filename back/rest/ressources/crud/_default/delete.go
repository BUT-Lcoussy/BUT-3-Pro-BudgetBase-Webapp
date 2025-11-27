package _default

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

func (d *DefaultCrud[T, PT]) Delete(ctx context.Context, pool *pgxpool.Pool, id string) error {
	query := fmt.Sprintf(
		"DELETE FROM %s WHERE %s = $1",
		d.Target.GetTableName(),
		d.Target.GetPKColumn(),
	)

	if _, err := pool.Exec(ctx, query, id); err != nil {
		return fmt.Errorf("delete failed: %w", err)
	}
	return nil
}
