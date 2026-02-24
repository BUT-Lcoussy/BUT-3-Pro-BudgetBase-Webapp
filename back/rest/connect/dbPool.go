package connect

import (
	"context"
	"log"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"
)

var Pool *pgxpool.Pool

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

	log.Println("PGX Pool initialized and Queries ready")
}

func GetPool() *pgxpool.Pool {
	if Pool == nil {
		log.Fatal("database pool not initialized: call connect.InitDBPool() first")
	}
	return Pool
}
