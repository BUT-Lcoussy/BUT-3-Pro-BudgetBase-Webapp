package fetchanalyse

import (
	"fmt"
	"net/http"
	"net/url"

	"workbench/budgetBase/rest/ressources/crud/_extend/analysis"
	budgetentity "workbench/budgetBase/rest/ressources/crud/_extend/budgetEntity"
	"workbench/budgetBase/rest/ressources/crud/_extend/operation"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func FetchAnalyseDetailled(c *gin.Context) {
	year := c.Param("year")
	besChoosed := c.QueryArray("be")
	for i, aBeChoosed := range besChoosed {
		besChoosed[i], _ = url.QueryUnescape(aBeChoosed)
	}

	analyseHub := hub.GetContextHub[analysis.AnalysisExtend](c, "analysis")
	budgetEntityHub := hub.GetContextHub[budgetentity.BudgetEntityExtend](c, "budget_entity")

	if err := analyseHub.Get(c, analyseHub.Pool, year); err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": fmt.Errorf("no analysis found for %s: %w", year, err),
		})
		return
	}

	if len(besChoosed) > 0 {
		if err := analyseHub.SumAeByCrbs(c, analyseHub.Pool, besChoosed); err != nil {
			c.JSON(http.StatusNotFound, gin.H{
				"error": fmt.Errorf("can't update sum of categories by filtering with Crbs %v : %w", besChoosed, err),
			})
			return
		}
	}

	bes, err := budgetEntityHub.List(c, budgetEntityHub.Pool)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": fmt.Errorf("no budget entity found: %w", err),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"analyse":         analyseHub.Target,
		"budget_entities": bes,
	})
}

func FetchFilteredDetailledCategory(c *gin.Context) {
	year := c.Param("year")
	category, _ := url.QueryUnescape(c.Param("category"))
	bes := c.QueryArray("be")
	for i, be := range bes {
		bes[i], _ = url.QueryUnescape(be)
	}

	operationHub := hub.GetContextHub[operation.OperationExtend](c, "operation")

	filteredOps, err := operationHub.ListByCategoryAndBudgetEntities(c, operationHub.Pool, year, category, bes)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": fmt.Errorf("no operations found for %s", year),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"operations": filteredOps,
	})
}

func FetchAnalyseDetailledTotalRepartition(c *gin.Context) {
	year := c.Param("year")
	budgetEntityHub := hub.GetContextHub[budgetentity.BudgetEntityExtend](c, "budget_entity")

	repartition, err := budgetEntityHub.GetTotalRepartition(c, budgetEntityHub.Pool, year)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": fmt.Sprintf("can't get repartition for %s: %v", year, err),
		})
		return
	}

	var largeTotal float64
	for _, r := range repartition {
		largeTotal += r.TotalAe
	}

	c.JSON(http.StatusOK, gin.H{
		"year":        year,
		"large_total": largeTotal,
		"repartition": repartition,
	})
}
