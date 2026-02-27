package categories

import (
	"fmt"
	"net/http"
	"net/url"

	"workbench/budgetBase/rest/ressources/crud/_extend/operation"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func RecategorizeOperation(c *gin.Context) {
	year := c.Param("year")
	oldCategory, _ := url.QueryUnescape(c.Param("category"))
	newYear, _ := url.QueryUnescape(c.Param("newYear"))
	newCategory, _ := url.QueryUnescape(c.Param("newCategory"))

	if oldCategory == "" || newCategory == "" || year == "" || newYear == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "missing parameters"})
		return
	}

	var body struct {
		Ids []string `json:"ids"`
	}
	if err := c.BindJSON(&body); err != nil || len(body.Ids) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body: ids array required"})
		return
	}

	oldAcID := year + "/" + oldCategory
	newAcID := newYear + "/" + newCategory

	operationHub := hub.GetContextHub[operation.OperationExtend](c, "operation")
	movedOps, err := operationHub.MoveOperations(c, operationHub.Pool, body.Ids, oldAcID, newAcID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": fmt.Errorf("failed to move operations from %s to %s: %w", oldCategory, newCategory, err).Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":              "Recategorization successful",
		"year_changed":         year != newYear,
		"moved_count":          len(movedOps.SuccessfulOps),
		"failed_to_move_count": len(movedOps.UnsuccessfulOps),
		"moved_details":        movedOps,
	})
}
