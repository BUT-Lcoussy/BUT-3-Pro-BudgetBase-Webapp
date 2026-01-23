package categories

import (
	"fmt"
	"log"
	"net/http"
	"os"

	"workbench/budgetBase/grpcClient"
	"workbench/budgetBase/rest/ressources/crud/_extend/analysis"
	exOperation "workbench/budgetBase/rest/ressources/crud/_extend/operation"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

func Categorize(c *gin.Context) {
	year := c.Param("year")

	log.Printf("Categorize called %s year\n", year)

	analyseHub := hub.GetContextHub[analysis.AnalysisExtend](c, "analysis")
	operationHub := hub.GetContextHub[exOperation.OperationExtend](c, "operation")

	list, err := operationHub.ListByDate(c, operationHub.Pool, year)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		c.AbortWithError(http.StatusInternalServerError, fmt.Errorf("can't list operations of %s year", year))
		return
	}

	link_domain_port := os.Getenv("LINKER_DOMAIN_PORT")
	if link_domain_port == "" {
		log.Fatal("LINKER_DOMAIN_PORT not set")
	}

	conn, err := grpc.NewClient(link_domain_port, grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		log.Println("❌ cannot connect to grpc:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc connection failed"})
		return
	}
	defer conn.Close()

	analysis, opIdsByCategories, err := grpcClient.RequestCategorizationProcess(conn, c, list)
	if err != nil {
		log.Println("❌ cannot request grpc:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc request failed"})
		return
	}

	err = analyseHub.Update(c, analyseHub.Pool, analysis)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		c.AbortWithError(http.StatusInternalServerError, fmt.Errorf("can't update analysis of %s year", year))
		return
	}

	for _, category := range opIdsByCategories {
		if err = operationHub.LinkToCategory(c, operationHub.Pool, category); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			c.AbortWithError(http.StatusInternalServerError, fmt.Errorf("can't link operations of %s category", category.CategoryId))
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"analysis": analysis,
	})
}
