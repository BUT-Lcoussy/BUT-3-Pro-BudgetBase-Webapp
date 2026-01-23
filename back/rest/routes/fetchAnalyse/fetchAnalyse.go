package fetchanalyse

import (
	"fmt"
	"net/http"

	"workbench/budgetBase/rest/ressources/crud/_extend/analysis"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func FetchAnalyse(c *gin.Context) {
	year := c.Param("year")

	analyseHub := hub.GetContextHub[analysis.AnalysisExtend](c, "analysis")
	if err := analyseHub.Get(c, analyseHub.Pool, year); err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": fmt.Errorf("no analysis found for %s: %w", year, err),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"analyse": analyseHub.Target,
	})
}
