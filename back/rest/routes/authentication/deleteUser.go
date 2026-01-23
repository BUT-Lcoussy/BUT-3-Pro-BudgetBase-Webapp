package authentication

import (
	"fmt"
	"net/http"

	"workbench/budgetBase/rest/ressources/crud/_extend/user"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

func DeleteUser(c *gin.Context) {
	id := c.Param("id")

	userHub := hub.GetContextHub[user.UserExtend](c, "user")
	if err := userHub.Delete(c, userHub.Pool, id); err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": fmt.Sprintf("can't delete user %s", id),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"user": id,
	})
}
