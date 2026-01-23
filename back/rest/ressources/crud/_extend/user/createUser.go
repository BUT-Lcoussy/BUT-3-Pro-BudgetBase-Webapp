package user

import (
	"context"
	"fmt"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (u *UserExtend) Create(ctx context.Context, pool *pgxpool.Pool) error {
	query := `
		INSERT INTO budgetbase.users (username, password_hash, email, role)
		VALUES ($1, $2, $3, $4)
		RETURNING *;
	`

	rows, err := pool.Query(ctx, query,
		u.Target.Username,
		u.Target.Password,
		u.Target.Email,
		u.Target.Role,
	)
	if err != nil {
		return fmt.Errorf("insert user failed: %w", err)
	}

	*u.Target, err = pgx.CollectOneRow(rows, pgx.RowToStructByName[models.User])
	if err != nil {
		return fmt.Errorf("failed to collect inserted user: %w", err)
	}

	return nil
}
