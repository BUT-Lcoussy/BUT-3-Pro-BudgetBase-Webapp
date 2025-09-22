package main

import (
	"log"
	"os"

	"workbench/budgetBase/rest/graph/connect"
	"workbench/budgetBase/rest/routes"

	"github.com/99designs/gqlgen/graphql/playground"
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

	// resolver := &resolver.Resolver{
	// 	Queries: connect.GetQueries(),
	// }

	// srv := handler.New(exec.NewExecutableSchema(exec.Config{Resolvers: resolver}))

	// srv.AddTransport(transport.Options{})
	// srv.AddTransport(transport.GET{})
	// srv.AddTransport(transport.POST{})

	// srv.SetQueryCache(lru.New[*ast.QueryDocument](1000))

	// srv.Use(extension.Introspection{})
	// srv.Use(extension.AutomaticPersistedQuery{
	// 	Cache: lru.New[string](100),
	// })

	r := gin.Default()

	// CORS pour le frontend
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	routes.Upload(r)

	r.Any("/", gin.WrapH(playground.Handler("GraphQL playground", "/query")))
	// r.Any("/query", gin.WrapH(srv))

	log.Printf("Server run on http://localhost:%s/", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatal("can't start server:", err)
	}
}
