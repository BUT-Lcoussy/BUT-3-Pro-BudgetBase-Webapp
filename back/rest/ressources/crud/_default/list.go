package _default

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (d *DefaultCrud[T, PT]) List(ctx context.Context, pool *pgxpool.Pool) ([]PT, error) {
	query := fmt.Sprintf("SELECT * FROM %s", d.Target.GetTableName())

	rows, err := pool.Query(ctx, query)
	if err != nil {
		return nil, err
	}

	structs, err := pgx.CollectRows(rows, pgx.RowToStructByName[T])
	if err != nil {
		return nil, err
	}

	ptrs := make([]PT, len(structs))
	for i := range structs {
		ptrs[i] = PT(&structs[i])
	}

	return ptrs, nil
}
