package connect

import (
	"context"
	"log"
	"os"

	"workbench/budgetBase/rest/queries"

	"github.com/jackc/pgx/v5/pgxpool"
)

var Pool *pgxpool.Pool
var Queries *queries.Queries

func InitDBPool() {
	pgURI := os.Getenv("POSTGRESQL_ADDON_URI")
	if pgURI == "" {
		log.Fatal("POSTGRESQL_ADDON_URI not set")
	}

	var err error
	Pool, err = pgxpool.New(context.Background(), pgURI)
	if err != nil {
		log.Fatalf("failed to create pgx pool: %v", err)
	}

	// Initialise sqlc queries avec le pool
	Queries = queries.New(Pool)

	log.Println("PGX Pool initialized and Queries ready")
}

func GetQueries() *queries.Queries {
	if Queries == nil {
		log.Fatal("database pool not initialized: call connect.InitDBPool() first")
	}
	return Queries
}

func GetPool() *pgxpool.Pool {
	if Pool == nil {
		log.Fatal("database pool not initialized: call connect.InitDBPool() first")
	}
	return Pool
}
