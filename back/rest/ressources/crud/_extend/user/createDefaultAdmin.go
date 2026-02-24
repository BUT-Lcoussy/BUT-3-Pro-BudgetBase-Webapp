package user

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"log"
	"os"
	"time"
	"workbench/budgetBase/rest/utils/authentication"

	goteamsnotify "github.com/atc0005/go-teams-notify"
	"github.com/jackc/pgx/v5/pgxpool"
)

func generateRandomPassword(length int) (string, error) {
	bytes := make([]byte, length)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(bytes), nil
}

func sendTeamsNotification(webhookURL, email, password string) error {
	client := goteamsnotify.NewClient()

	msg := messagecard.NewMessageCard()
	msg.Title = "🚨 Initialisation Système - Nouvel Admin"
	msg.Text = "Un nouvel administrateur de secours a été généré automatiquement car la base de données ne contenait aucun administrateur."
	msg.ThemeColor = "#FF0000" // Rouge pour attirer l'attention

	// Section avec les infos sensibles
	section := messagecard.NewSection()
	section.ActivityTitle = "🔐 Identifiants de connexion"
	section.ActivitySubtitle = "À utiliser immédiatement pour changer le mot de passe."

	// Utilisation du Markdown pour formater
	// Attention : Teams supporte un sous-ensemble de Markdown
	section.Text = fmt.Sprintf(
		"**Username/Email:** %s  \n**Password:** `%s`",
		email,
		password,
	)

	// Ajout d'une info supplémentaire
	section.AddFact(messagecard.NewFact("Environment", os.Getenv("APP_ENV")))
	section.AddFact(messagecard.NewFact("Date", time.Now().Format(time.RFC1123)))

	msg.AddSection(section)

	// Envoi
	return client.Send(webhookURL, msg)
}

func (u *UserExtend) CreateDefaultAdmin(ctx context.Context, pool *pgxpool.Pool) error {
	adminUsername := os.Getenv("DEFAULT_ADMIN_USERNAME")
	adminEmail := os.Getenv("DEFAULT_ADMIN_EMAIL")
	webhookURL := os.Getenv("TEAMS_WEBHOOK_URL")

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

	if webhookURL == "" {
		log.Printf("⚠️ TEAMS_WEBHOOK_URL not define.")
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

	if err := sendTeamsNotification(webhookURL, rescueEmail, randomPass); err != nil {
		log.Printf("❌ ERREUR ENVOI TEAMS (%v). LE MOT DE PASSE EST : %s", err, randomPass)
		return fmt.Errorf("erreur envoi teams: %v", err)
	}

	log.Println("✅ Admin créé avec succès. Identifiants envoyés sur Teams.")

	return nil
}
