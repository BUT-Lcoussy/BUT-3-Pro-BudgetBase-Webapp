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
		log.Println("⚠️ Pas de DEFAULT_ADMIN_EMAIL/PASSWORD défini. Création de l'admin ignorée.")
		return nil
	}

	var dummy int
	err := pool.QueryRow(ctx, "SELECT 1 FROM budgetbase.users WHERE email = $1", adminEmail).Scan(&dummy)

	if err == nil {
		log.Println("✅ L'admin par défaut existe déjà.")
		return nil
	}

	if err != pgx.ErrNoRows {
		return fmt.Errorf("❌ Erreur lors de la vérification de l'admin: %v", err)
	}

	hashedPassword, err := authentication.HashPassword(adminPass)
	if err != nil {
		return fmt.Errorf("erreur hashage mot de passe: %v", err)
	}

	query := `
        INSERT INTO budgetbase.users (username, password_hash, email, role) 
        VALUES ($1, $2, $3, $4)
    `
	_, err = pool.Exec(ctx, query, adminUsername, hashedPassword, adminEmail, "admin")

	if err != nil {
		return fmt.Errorf("❌ Erreur lors de la création de l'admin par défaut: %v", err)
	}

	log.Printf("🎉 Admin par défaut créé : %s", adminEmail)
	return nil
}
