package main

import (
	"log"
	"os"

	"workbench/budgetBase/rest/connect"
	"workbench/budgetBase/rest/ressources"
	"workbench/budgetBase/rest/routes"

	"github.com/gin-gonic/gin"
)

const defaultPort = "8080"

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = defaultPort
	}

	// Optional: run schema + seed once in dev
	connect.SetDB()
	connect.InitDBPool()

	r := gin.Default()

	// CORS pour le frontend
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	api := r.Group("/api")
	{
		v1 := api.Group("/v1")
		{
			v1.POST("/upload", routes.Upload)
			v1.GET("/categorize", routes.Categorize)
			v1.GET("/dates", routes.GetDates)
		}
	}

	env := os.Getenv("APP_ENV")
	if env == "prod" {
		ressources.SetupStatic(r)
	}

	log.Printf("Server run on http://localhost:%s/", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("can't start server:", err)
	}
}
