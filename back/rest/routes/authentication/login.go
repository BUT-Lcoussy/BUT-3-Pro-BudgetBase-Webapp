package authentication

import (
	"fmt"
	"net/http"
	"workbench/budgetBase/rest/ressources/crud/_extend/user"
	"workbench/budgetBase/rest/ressources/hub"

	"github.com/gin-gonic/gin"
)

type LoginInput struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func Login(c *gin.Context) {
	var input LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid data"})
		return
	}

	UserHub := hub.GetContextHub[user.UserExtend](c, "user")
	token, err := UserHub.GetToken(c, UserHub.Pool, input.Username, input.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		c.AbortWithError(http.StatusInternalServerError, fmt.Errorf("can't generate token"))
		return
	}

	c.JSON(http.StatusOK, gin.H{"token": token})
}
