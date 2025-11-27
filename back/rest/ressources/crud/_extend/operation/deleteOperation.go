package operation

import (
	"context"
	"fmt"
	"workbench/budgetBase/rest/connect"

	"github.com/jackc/pgx/v5/pgxpool"
)

func deleteOpByOperation(id, op_type, type_id string) error {
	pool := connect.GetPool()
	_, err := pool.Query(context.Background(), fmt.Sprintf(`DELETE FROM budgetbase.%s WHERE %s = $1`, op_type, type_id), id)
	if err != nil {
		return fmt.Errorf("query error: %v", err)
	}
	return nil
}
func (e *OperationExtend) Delete(ctx context.Context, pool *pgxpool.Pool, id string) error {
	if err := e.DefaultCrud.Get(ctx, pool, id); err != nil {
		return fmt.Errorf("default Get failed: %w", err)
	}
	deleteOpByOperation(id, e.Target.Type, e.Target.TypeID)

	if err := e.DefaultCrud.Delete(ctx, pool, id); err != nil {
		return fmt.Errorf("default Delete failed: %w", err)
	}
	return nil
}
