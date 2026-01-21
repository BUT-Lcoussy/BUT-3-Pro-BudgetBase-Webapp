package operation

import (
	"context"
	"fmt"
	"log"
	"time"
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

func updateAnalysisTime(ctx context.Context, pool *pgxpool.Pool, year string) error {
	query := `
		UPDATE budgetbase.analysis
		SET updated_at = $1
		WHERE year = $2;
	`
	_, err := pool.Query(ctx, query, time.Now(), year)
	if err != nil {
		return fmt.Errorf("update analysis updated time %s: %w", time.Now(), err)
	}
	return nil
}

// func updateAnalysisCategoryOfOperation(ctx context.Context, operation *models.Operation) error {
// 	pool := connect.GetPool()

// 	if err := updateAnalysisTime(ctx, pool, operation.Year); err != nil {
// 		return fmt.Errorf("Update update_time of an analysis failed : %w", err)
// 	}

// 	if err := getAnalysisCategoryByOperation(operation); err != nil {
// 		return fmt.Errorf("Get the category of the operation %s : %w", operation.ID, err)
// 	}

// 	query := `
// 		UPDATE budgetbase.analysis_category
// 		SET operation_nb = operation_nb - 1,
// 			total_ae = total_ae - $1
// 		WHERE year = $2 AND category = $3;
// 	`
// 	_, err := pool.Query(context.Background(), query, operation.Ae, operation.Year, operation.AnalysisCategory.AnalysisCategory.Category)
// 	if err != nil {
// 		return fmt.Errorf("update analysis category %s for this operation removal %s : %w", operation.AnalysisCategory.AnalysisCategory.Category, operation.ID, err)
// 	}
// 	return nil
// }

// func (e *OperationExtend) Delete(ctx context.Context, pool *pgxpool.Pool, id string) error {
// 	if err := e.DefaultCrud.Get(ctx, pool, id); err != nil {
// 		return fmt.Errorf("default Get failed: %w", err)
// 	}
// 	updateAnalysisCategoryOfOperation(ctx, e.Target)
// 	deleteOpByOperation(id, e.Target.Type, e.Target.TypeID)

//		if err := e.DefaultCrud.Delete(ctx, pool, id); err != nil {
//			return fmt.Errorf("default Delete failed: %w", err)
//		}
//		return nil
//	}
func (e *OperationExtend) Delete(ctx context.Context, pool *pgxpool.Pool, id string) error {
	if err := e.DefaultCrud.Get(ctx, pool, id); err != nil {
		return fmt.Errorf("default Get failed: %w", err)
	}
	_ = updateAnalysisTime(ctx, pool, e.Target.Year)
	query := `DELETE FROM budgetbase.operation WHERE id = $1`

	_, err := pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to execute delete (reset) query: %w", err)
	}
	log.Printf("Opération %s réinitialisée vers la catégorie 'À Catégoriser' (Soft Delete)", id)

	return nil
}
