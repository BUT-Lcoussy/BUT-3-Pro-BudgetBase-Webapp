package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"workbench/budgetBase/rest/connect"
	"workbench/budgetBase/rest/ressources/hub"
	"workbench/budgetBase/rest/routes"
	"workbench/budgetBase/rest/routes/authentication"
	"workbench/budgetBase/rest/routes/categories"
	fetchanalyse "workbench/budgetBase/rest/routes/fetchAnalyse"
	authutils "workbench/budgetBase/rest/utils/authentication"
	"workbench/budgetBase/rest/utils/static"

	"github.com/gin-gonic/gin"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

const defaultPort = "8080"

func testgRPC() error {
	link_domain_port := os.Getenv("LINKER_DOMAIN_PORT")
	if link_domain_port == "" {
		log.Fatal("LINKER_DOMAIN_PORT not set")
	}

	conn, err := grpc.NewClient(link_domain_port, grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		return fmt.Errorf("❌ cannot connect to grpc: %s", err)
	}
	defer conn.Close()
	return nil
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = defaultPort
	}

	connect.SetDB()
	connect.InitDBPool()

	newHub := hub.NewCrudHub()

	if err := testgRPC(); err != nil {
		log.Fatal("can't connect to rpc service", err)
	}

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
			v1.POST("/login", authentication.Login)
		}

		protected := api.Group("/v1")
		protected.Use(authutils.AuthMiddleware())
		{
			admin := protected.Group("/admin")
			admin.Use(authutils.AdminOnly())
			{
				admin.GET("/users", authentication.ListUsers)
				admin.POST("/users", authentication.CreateUser)
				admin.PUT("/users/:id", authentication.UpdateUser)
				admin.DELETE("/users/:id", authentication.DeleteUser)
			}

			protected.GET("/available-years", fetchanalyse.FetchAvailableYears)
			protected.POST("/upload", routes.Upload)
			protected.GET("/categorize/:year", categories.Categorize)

			analysis := protected.Group("/analyse")
			{
				analysis.GET("/:year", fetchanalyse.FetchAnalyse)
				analysis.GET("/:year/detail", fetchanalyse.FetchAnalyseDetailled)
				analysis.GET("/:year/detail/total-repartition", fetchanalyse.FetchAnalyseDetailledTotalRepartition)
				analysis.GET("/:year/detail/:category", fetchanalyse.FetchFilteredDetailledCategory)
				analysis.GET("/:year/detail/export/ej", fetchanalyse.ExportEjCSV)
				analysis.GET("/:year/detail/export/mission", fetchanalyse.ExportMissionCSV)
				analysis.PUT("/:year/detail/:category/uncategorize", categories.UncategorizeOperation)
				analysis.PUT("/:year/detail/:category/recategorize/:newYear/:newCategory", categories.RecategorizeOperation)
			}
		}
	}

	env := os.Getenv("APP_ENV")
	if env == "prod" {
		if err := newHub.Users.CreateDefaultAdmin(context.Background(), connect.GetPool()); err != nil {
			log.Printf("⚠️ Admin init: %v", err)
		}
		static.SetupStatic(r)
	}

	log.Printf("Server run on http://localhost:%s/", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("can't start server:", err)
	}
}
