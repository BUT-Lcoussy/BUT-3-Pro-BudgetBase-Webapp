package connect

import (
	"context"
	"log"
	"os"

	"github.com/jackc/pgx/v5"
	"github.com/joho/godotenv"
)

// SeedDB establishes a single connection to run schema + seed
func SetDB() {
	err := godotenv.Load("../.env")
	if err != nil {
		log.Printf("Impossible de charger le fichier .env: %v", err)
	}

	pgURI := os.Getenv("POSTGRESQL_ADDON_URI")
	if pgURI == "" {
		log.Fatal("POSTGRESQL_ADDON_URI not set")
	}

	// Connexion unique pour exécuter le schema
	conn, err := pgx.Connect(context.Background(), pgURI)
	if err != nil {
		log.Fatalf("Unable to connect to database: %v", err)
	}
	defer conn.Close(context.Background())

	// Lecture et exécution du schema.sql
	schemaPath := "graph/connect/data/schema.sql"
	schemaContent, err := os.ReadFile(schemaPath)
	if err != nil {
		log.Printf("warning: cannot read schema file %s: %v (skipping schema)", schemaPath, err)
		return
	}

	_, err = conn.Exec(context.Background(), string(schemaContent))
	if err != nil {
		log.Fatalf("failed to execute schema.sql: %v", err)
	}

	log.Println("Schema executed successfully")

	// Lecture et exécution du seed.sql
	// seedPath := "graph/connect/data/seed.sql"
	// seedContent, err := os.ReadFile(seedPath)
	// if err != nil {
	// 	log.Printf("warning: cannot read seed file %s: %v (skipping seed)", seedPath, err)
	// 	return
	// }

	// _, err = conn.Exec(context.Background(), string(seedContent))
	// if err != nil {
	// 	log.Fatalf("failed to execute seed.sql: %v", err)
	// }

	// log.Println("Seed inserted successfully")
}
