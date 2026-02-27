package budgetentity

import (
	"context"
	"fmt"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type BeRepartition struct {
	models.BudgetEntity
	TotalAe    float64 `json:"total_ae" db:"total_ae"`
	Percentage float64 `json:"percentage" db:"percentage"`
}

func (e *BudgetEntityExtend) GetTotalRepartition(ctx context.Context, pool *pgxpool.Pool, year string) ([]BeRepartition, error) {
	rows, err := pool.Query(ctx, `
        SELECT 
            be.id,
            be.crb,
            be.so,
            be.sub_so,
            SUM(obe.ae) as total_ae,
            ROUND((SUM(obe.ae) / NULLIF(SUM(SUM(obe.ae)) OVER (), 0)) * 100, 2) as percentage
        FROM budgetbase.op_budget_entity obe
        JOIN budgetbase.budget_entity be ON be.id = obe.be_id
        JOIN budgetbase.operation op ON op.id = obe.op_id
        WHERE op.year = $1
        GROUP BY be.id, be.crb, be.so, be.sub_so
        ORDER BY total_ae DESC
    `, year)
	if err != nil {
		return nil, fmt.Errorf("query repartition: %w", err)
	}
	defer rows.Close()

	return pgx.CollectRows(rows, pgx.RowToStructByName[BeRepartition])
}
