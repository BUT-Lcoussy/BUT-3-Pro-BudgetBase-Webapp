package routes

import (
	"fmt"
	"net/http"

	"workbench/budgetBase/rest/ressources/crud/_extend/operation"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func DeleteOperation(c *gin.Context) {
	id := c.Param("id")

	operationHub := hub.GetContextHub[operation.OperationExtend](c, "operation")

	if err := operationHub.Delete(c, operationHub.Pool, id); err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": fmt.Errorf("can't delete operation %s", id),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"operation": id,
	})
}
