package _default

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (d *DefaultCrud[T]) List(ctx context.Context, pool *pgxpool.Pool) ([]T, error) {
	query := fmt.Sprintf("SELECT * FROM %s", d.Target.GetTableName())

	rows, err := pool.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByName[T])
}
