package connect

import (
	"log"
	"os"
	"workbench/budgetBase/rest/ressources/crud/_extend/user"
	"workbench/budgetBase/rest/ressources/models"
)

func CreateDefaultAdmin(hub *user.UserExtend) {
	// 1. Récupérer les identifiants depuis l'ENV
	adminEmail := os.Getenv("DEFAULT_ADMIN_EMAIL")
	adminPass := os.Getenv("DEFAULT_ADMIN_PASSWORD")

	// Si pas de variables d'env, on ne fait rien (sécurité pour la prod si on oublie)
	if adminEmail == "" || adminPass == "" {
		log.Println("⚠️ Pas de DEFAULT_ADMIN_EMAIL/PASSWORD défini. Création de l'admin ignorée.")
		return
	}

	// 2. Vérifier si cet utilisateur existe déjà
	var user models.User
	result := db.Where("email = ?", adminEmail).First(&user)

	if result.Error == nil {
		log.Println("✅ L'admin par défaut existe déjà.")
		return
	}

	// 3. Créer l'utilisateur s'il n'existe pas
	// Hash du mot de passe (adaptez selon votre fonction existante dans security.go)
	hashedPassword, err := HashPassword(adminPass)
	if err != nil {
		log.Fatalf("Erreur lors du hashage du mot de passe admin: %v", err)
	}

	newAdmin := models.User{
		Email:    adminEmail,
		Password: hashedPassword,
		Role:     "admin", // Assurez-vous que votre modèle a ce champ ou gère les rôles
		// Ajoutez d'autres champs obligatoires ici (Nom, Prénom, etc.)
	}

	if err := db.Create(&newAdmin).Error; err != nil {
		log.Printf("❌ Erreur lors de la création de l'admin par défaut: %v", err)
	} else {
		log.Printf("🎉 Admin par défaut créé : %s", adminEmail)
	}
}
