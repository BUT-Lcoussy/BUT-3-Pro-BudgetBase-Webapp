package routes

import (
	"fmt"
	"net/http"

	"workbench/budgetBase/cmd"
	"workbench/budgetBase/rest/ressources/crud/_extend/analysis"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func FetchAnalyse(c *gin.Context) {
	year := c.Query("year")

	analyseHub := hub.GetContextHub[analysis.AnalysisExtend](c, "analysis")
	analyseHub.Get(c, analyseHub.Pool, year)
	if err := analyseHub.Get(c, analyseHub.Pool, year); err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": fmt.Sprintf("No analysis found for %s", year),
		})
		return
	}
	fmt.Println(cmd.PrettyPrint(analyseHub.Target))

	c.JSON(http.StatusOK, gin.H{
		"analyse": analyseHub.Target,
	})
}
