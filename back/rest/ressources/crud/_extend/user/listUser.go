package user

import (
	"context"
	"fmt"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/jackc/pgx/v5/pgxpool"
)

func (u *UserExtend) List(ctx context.Context, pool *pgxpool.Pool) ([]*models.User, error) {
	userSlice, err := u.DefaultCrud.List(ctx, pool)
	if err != nil {
		return nil, fmt.Errorf("default Get failed: %w", err)
	}

	for _, user := range userSlice {
		user.Password = ""
	}

	return userSlice, nil

}
