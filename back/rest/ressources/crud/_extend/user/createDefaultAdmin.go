package user

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"log"
	"os"
	"workbench/budgetBase/rest/utils/authentication"

	"github.com/jackc/pgx/v5/pgxpool"
)

func generateRandomPassword(length int) (string, error) {
	bytes := make([]byte, length)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(bytes), nil
}

func (u *UserExtend) CreateDefaultAdmin(ctx context.Context, pool *pgxpool.Pool) error {
	adminUsername := os.Getenv("DEFAULT_ADMIN_USERNAME")
	adminEmail := os.Getenv("DEFAULT_ADMIN_EMAIL")

	if adminEmail == "" {
		log.Println("⚠️ DEFAULT_ADMIN_EMAIL not define. admin creation ignored.")
		return nil
	}

	var adminCount int
	err := pool.QueryRow(ctx, "SELECT count(*) FROM budgetbase.users WHERE role = 'admin'").Scan(&adminCount)
	if err != nil {
		return fmt.Errorf("❌ Can't check existing admins: %v", err)
	}
	if adminCount > 0 {
		log.Println("✅ System initialized : One or many admins are already created.")
		return nil
	}

	generatedPass, err := generateRandomPassword(16)
	if err != nil {
		return fmt.Errorf("error generation password: %v", err)
	}

	hashedPassword, err := authentication.HashPassword(generatedPass)
	if err != nil {
		return fmt.Errorf("error hashing password: %v", err)
	}

	query := `
        INSERT INTO budgetbase.users (username, password_hash, email, role) 
        VALUES ($1, $2, $3, $4)
    `
	_, err = pool.Exec(ctx, query, adminUsername, hashedPassword, adminEmail, "admin")

	if err != nil {
		return fmt.Errorf("❌ Error while creating default admin: %v", err)
	}

	log.Println("╔══════════════════════════════════════════════════════════════╗")
	log.Println("║               🚀 INITIALIZATION ADMIN                         ║")
	log.Println("╠══════════════════════════════════════════════════════════════╣")
	log.Printf("║ 👤 User  : %-48s ║\n", adminUsername)
	log.Printf("║ 📧 Email : %-48s ║\n", adminEmail)
	log.Println("║                                                              ║")
	log.Printf("║ 🔑 PASS  : %s \n", generatedPass)
	log.Println("║                                                              ║")
	log.Println("║ ⚠️  FOR YOUR FIRST CONNECTION, REPLACE THIS USER WITH YOURS. ║")
	log.Println("╚══════════════════════════════════════════════════════════════╝")
	return nil
}
