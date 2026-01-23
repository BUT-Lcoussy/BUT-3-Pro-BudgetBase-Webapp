package fetchanalyse

import (
	"fmt"
	"net/http"
	"workbench/budgetBase/rest/ressources/crud/_extend/analysis"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func FetchAvailableYears(c *gin.Context) {
	analyseHub := hub.GetContextHub[analysis.AnalysisExtend](c, "analysis")
	var years []string
	var err error

	if years, err = analyseHub.ListAvailableYears(c, analyseHub.Pool); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": fmt.Errorf("no years analysed found: %w", err),
		})
		return
	}

	if years == nil {
		years = []string{}
	}

	c.JSON(http.StatusOK, gin.H{
		"years": years,
	})
}
