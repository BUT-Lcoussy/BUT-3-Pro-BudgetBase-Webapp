package routes

import (
	"net/http"

	"workbench/budgetBase/rest/ressources/crud/_extend/analysis"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func FetchAnalyse(c *gin.Context) {
	year := c.Query("year")

	analyseHub := hub.GetContextHub[analysis.AnalysisExtend](c, "analysis")

	analyseHub.Get(c, analyseHub.Pool, year)
	c.JSON(http.StatusOK, gin.H{
		"analyse": analyseHub,
	})
}
