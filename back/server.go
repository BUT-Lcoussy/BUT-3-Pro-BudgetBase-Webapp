package main

import (
	"log"
	"os"

	"workbench/budgetBase/rest/connect"
	"workbench/budgetBase/rest/ressources"
	"workbench/budgetBase/rest/ressources/hub"
	"workbench/budgetBase/rest/routes"

	"github.com/gin-gonic/gin"
)

const defaultPort = "8080"

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = defaultPort
	}

	connect.SetDB()
	connect.InitDBPool()

	newHub := hub.NewCrudHub()

	r := gin.Default()

	r.Use(
		func(c *gin.Context) {
			c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
			c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
			c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			if c.Request.Method == "OPTIONS" {
				c.AbortWithStatus(204)
				return
			}
			c.Next()
		},
	)
	for _, service := range newHub.Services() {
		r.Use(hub.ContextHubMiddleware(service))
	}

	api := r.Group("/api")
	{
		v1 := api.Group("/v1")
		{
			v1.GET("/available-years", routes.FetchAvailableYears)
			v1.POST("/upload", routes.Upload)
			v1.GET("/categorize/:year", routes.Categorize)

			analysis := v1.Group("/analyse")
			{
				analysis.GET("/:year", routes.FetchAnalyse)
				analysis.GET("/:year/detail", routes.FetchAnalyseDetailled)
				analysis.GET("/:year/detail/:category", routes.FetchFilteredDetailledCategory)
				analysis.PUT("/:year/detail/:category/uncategorize", routes.UncategorizeOperation)
				analysis.PUT("/:year/detail/:category/recategorize/:newCategory", routes.RecategorizeOperation)
			}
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
