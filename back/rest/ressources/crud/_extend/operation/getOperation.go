package operation

import (
	"context"
	"errors"
	"fmt"
	"workbench/budgetBase/rest/connect"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type OperationAcjoinedAc struct {
	AcID        string  `db:"ac_id"`
	OpID        string  `db:"op_id"`
	ID          string  `db:"id"`
	Year        string  `db:"year"`
	Category    string  `db:"category"`
	OperationNb int64   `db:"operation_nb"`
	TotalAE     float64 `db:"total_ae"`
}

func getAnalysisCategoryByOperation(operation *models.Operation) error {
	pool := connect.GetPool()
	rows, err := pool.Query(
		context.Background(),
		`SELECT oac.ac_id, oac.op_id,
		        ac.id, ac.year, ac.category, ac.operation_nb, ac.total_ae
		 FROM budgetbase.op_analysis_category oac
		 JOIN budgetbase.analysis_category ac ON ac.id = oac.ac_id
		 WHERE oac.op_id = $1`,
		operation.ID,
	)
	if err != nil {
		return fmt.Errorf("query analysis category: %w", err)
	}
	defer rows.Close()

	acRow, err := pgx.CollectOneRow(rows, pgx.RowToStructByName[OperationAcjoinedAc])
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return fmt.Errorf("no category found for this operation: %w", err)
		}
		return fmt.Errorf("CollectRows Ac: %w", err)
	}

	resultAc := &models.OpAnalysisCategory{
		AcID: acRow.AcID,
		OpID: acRow.OpID,
		AnalysisCategory: &models.AnalysisCategory{
			ID:          acRow.ID,
			Year:        acRow.Year,
			Category:    acRow.Category,
			OperationNb: acRow.OperationNb,
			TotalAE:     acRow.TotalAE,
		},
	}
	operation.AnalysisCategory = resultAc
	return nil
}

type OperationBejoinedBe struct {
	BeID  string  `db:"be_id"`
	OpID  string  `db:"op_id"`
	Ae    float64 `db:"ae"`
	Crb   string  `db:"crb"`
	So    string  `db:"so"`
	SubSo string  `db:"sub_so"`
}

func getBudgetEntitiesByOperation(operation *models.Operation) error {
	pool := connect.GetPool()
	rows, err := pool.Query(
		context.Background(),
		`SELECT obe.be_id, obe.op_id, obe.ae,
		        be.crb, be.so, be.sub_so
		 FROM budgetbase.op_budget_entity obe
		 JOIN budgetbase.budget_entity be ON be.id = obe.be_id
		 WHERE obe.op_id = $1`,
		operation.ID,
	)
	if err != nil {
		return fmt.Errorf("query budget entity: %w", err)
	}
	defer rows.Close()

	beRows, err := pgx.CollectRows(rows, pgx.RowToStructByName[OperationBejoinedBe])
	if err != nil {
		return fmt.Errorf("CollectRows Ac: %w", err)
	}

	var resultBE []models.OpBudgetEntity
	for _, r := range beRows {
		resultBE = append(resultBE, models.OpBudgetEntity{
			BeID: r.BeID,
			OpID: r.OpID,
			Ae:   r.Ae,
			BudgetEntity: &models.BudgetEntity{
				ID:    r.BeID,
				Crb:   r.Crb,
				So:    r.So,
				SubSO: r.SubSo,
			},
		})
	}

	if len(resultBE) > 0 {
		operation.BudgetEntities = &resultBE
	}
	return nil
}

func getOpByType(operation *models.Operation, row pgx.Rows) error {
	if operation.Operation == nil {
		operation.Operation = new(models.OperationLink)
	}
	var err error
	switch {
	case operation.MissionID != nil && operation.ID == *operation.MissionID:
		*operation.Operation, err = pgx.CollectOneRow(row, pgx.RowToStructByName[models.Mission])
		if err != nil {
			return err
		}
		return nil
	case operation.EjID != nil && operation.ID == *operation.EjID:
		*operation.Operation, err = pgx.CollectOneRow(row, pgx.RowToStructByName[models.Ej])
		if err != nil {
			return err
		}
		return nil
	default:
		return fmt.Errorf("error getting linking an operation with its mission/ej")
	}
}

func getOpByOperation(operation *models.Operation, id string) error {
	pool := connect.GetPool()
	rows, err := pool.Query(context.Background(), fmt.Sprintf(`SELECT * FROM budgetbase.%s WHERE %s = $1`, operation.Type, operation.TypeID), id)
	if err != nil {
		return fmt.Errorf("query error: %v", err)
	}

	if err = getOpByType(operation, rows); err != nil {
		return fmt.Errorf("collectRow error: %v", err)
	}
	return nil
}

func (e *OperationExtend) Get(ctx context.Context, pool *pgxpool.Pool, id string) error {
	if err := e.DefaultCrud.Get(ctx, pool, id); err != nil {
		return fmt.Errorf("default Get failed: %w", err)
	}

	getOpByOperation(e.Target, id)
	getBudgetEntitiesByOperation(e.Target)
	getAnalysisCategoryByOperation(e.Target)
	return nil
}
