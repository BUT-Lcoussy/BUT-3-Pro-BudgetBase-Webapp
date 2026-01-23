package authentication

import (
	"fmt"
	"net/http"
	"workbench/budgetBase/rest/ressources/crud/_extend/user"
	"workbench/budgetBase/rest/ressources/hub"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/gin-gonic/gin"
)

func ListUsers(c *gin.Context) {
	userHub := hub.GetContextHub[user.UserExtend](c, "user")
	var users []*models.User
	var err error

	if users, err = userHub.List(c, userHub.Pool); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": fmt.Errorf("no users found: %w", err),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"users": users,
	})
}
