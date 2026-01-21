package analysis

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

func (e *AnalysisExtend) SumAeByCrbs(ctx context.Context, pool *pgxpool.Pool, beIds []string) error {
	query := `
        SELECT 
            opac.ac_id, 
            COUNT(op.id) as operation_nb,
            COALESCE(SUM(op.ae), 0) as total_ae 
        FROM budgetbase.operation op
        JOIN budgetbase.op_analysis_category opac ON opac.op_id = op.id
        WHERE op.year = $1 
        AND EXISTS (
            SELECT 1 
            FROM budgetbase.op_budget_entity opbe 
            WHERE opbe.op_id = op.id 
            AND opbe.be_id = ANY($2)
        )
        GROUP BY opac.ac_id
	`

	rows, err := pool.Query(ctx, query, e.Target.Year, beIds)
	if err != nil {
		return fmt.Errorf("query aggregated operations: %w", err)
	}
	defer rows.Close()

	type aggData struct {
		Nb    int64
		Total float64
	}

	sums := make(map[string]aggData)
	for rows.Next() {
		var categoryId string
		var operationNb int64
		var totalAe float64
		if err := rows.Scan(&categoryId, &operationNb, &totalAe); err != nil {
			return err
		}
		sums[categoryId] = aggData{Nb: operationNb, Total: totalAe}
	}

	if e.Target.Categories != nil {
		for i := range *e.Target.Categories {
			actualCategoryId := (*e.Target.Categories)[i].ID
			if data, ok := sums[actualCategoryId]; ok {
				(*e.Target.Categories)[i].OperationNb = data.Nb
				(*e.Target.Categories)[i].TotalAE = data.Total
			} else {
				(*e.Target.Categories)[i].OperationNb = 0
				(*e.Target.Categories)[i].TotalAE = 0
			}
		}
	}

	return nil
}
