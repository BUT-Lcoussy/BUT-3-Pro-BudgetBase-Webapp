package user

import (
	"context"
	"fmt"
	"workbench/budgetBase/rest/utils/authentication"

	"github.com/jackc/pgx/v5/pgxpool"
)

func (u *UserExtend) GetToken(ctx context.Context, pool *pgxpool.Pool, username, password string) (string, error) {
	query := `
		SELECT id, username, password_hash, email, role 
		FROM budgetbase.users 
		WHERE username=$1
	`

	err := pool.QueryRow(ctx, query, username).Scan(&u.Target.ID, &u.Target.Username, &u.Target.Password, &u.Target.Email, &u.Target.Role)
	if err != nil {
		return nil, fmt.Errorf("query to get user %s failed: %w", username, err)
	}

	if !authentication.CheckPasswordHash(password, u.Target.Password) {
		return nil, fmt.Errorf("Failed to check the password %s : %w", password, err)
	}

	token, err := authentication.GenerateToken(u.Target.Username, u.Target.Role, u.Target.Email)
	if err != nil {
		return nil, fmt.Errorf("Failed to generate the token for this user %s : %w", u.Target.Username, err)
	}

	return token, nil
}
