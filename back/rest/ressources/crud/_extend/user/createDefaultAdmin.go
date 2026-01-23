package user

import (
	"context"
	"fmt"
	"log"
	"os"
	"workbench/budgetBase/rest/utils/authentication"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func (u *UserExtend) CreateDefaultAdmin(ctx context.Context, pool *pgxpool.Pool) error {
	adminUsername := os.Getenv("DEFAULT_ADMIN_USERNAME")
	adminEmail := os.Getenv("DEFAULT_ADMIN_EMAIL")
	adminPass := os.Getenv("DEFAULT_ADMIN_PASSWORD")

	if adminEmail == "" || adminPass == "" {
		return fmt.Errorf("⚠️ Pas de DEFAULT_ADMIN_EMAIL/PASSWORD défini. Création de l'admin ignorée.")
	}

	var dummy int
	err := pool.QueryRow(ctx, "SELECT 1 FROM budgetbase.users WHERE email = $1", adminEmail).Scan(&dummy)
	if err == nil {
		return fmt.Errorf("✅ L'admin par défaut existe déjà.")
	}
	if err != pgx.ErrNoRows {
		return fmt.Errorf("❌ Erreur lors de la vérification de l'admin: %v", err)
	}

	hashedPassword, err := authentication.HashPassword(adminPass)
	if err != nil {
		log.Fatalf("Erreur lors du hashage du mot de passe admin: %v", err)
	}

	query := `
		INSERT INTO users (username, password_hash, email, role) 
		VALUES ($1, $2, $3, $4)
	`
	_, err = pool.Exec(ctx, query, adminUsername, hashedPassword, adminEmail, "admin")

	if err != nil {
		return fmt.Errorf("❌ Erreur lors de la création de l'admin par défaut: %v", err)
	}

	log.Printf("🎉 Admin par défaut créé : %s", adminEmail)
	return nil
}
