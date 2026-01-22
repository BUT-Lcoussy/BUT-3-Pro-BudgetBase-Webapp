package categories

import (
	"net/http"

	"workbench/budgetBase/rest/ressources/crud/_extend/operation"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func UncategorizeOperation(c *gin.Context) {
	var body struct {
		Ids []string `json:"ids"`
	}

	if err := c.BindJSON(&body); err != nil || len(body.Ids) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body: ids array required"})
		return
	}

	operationHub := hub.GetContextHub[operation.OperationExtend](c, "operation")

	failed := []string{}

	for _, id := range body.Ids {
		if err := operationHub.Delete(c, operationHub.Pool, id); err != nil {
			failed = append(failed, id)
		}
	}

	if len(failed) > 0 {
		c.JSON(http.StatusNotFound, gin.H{
			"error":     "some operations could not be uncategorize",
			"failedIds": failed,
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"operations": body.Ids,
	})
}
