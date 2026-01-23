package authentication

import (
	"fmt"
	"net/http"
	"workbench/budgetBase/rest/ressources/crud/_extend/user"
	"workbench/budgetBase/rest/ressources/hub"
	"workbench/budgetBase/rest/ressources/models"
	"workbench/budgetBase/rest/utils/authentication"

	"github.com/gin-gonic/gin"
)

type UpdateUserInput struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password"`
	Email    string `json:"email"`
	Role     string `json:"role"`
}

func UpdateUser(c *gin.Context) {
	id := c.Param("id")

	var input UpdateUserInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hash, _ := authentication.HashPassword(input.Password)

	userHub := hub.GetContextHub[user.UserExtend](c, "user")

	newUser := &models.User{
		Username: input.Username,
		Password: hash,
		Email:    input.Email,
		Role:     input.Role,
	}
	newUser.SetID(id)

	if err := userHub.Update(c, userHub.Pool, newUser); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": fmt.Errorf("can't update user %s: %w", input.Username, err),
		})
		return
	}
	userHub.Target.Password = ""

	c.JSON(http.StatusOK, gin.H{
		"msg":  fmt.Sprintf("User %s Updated", userHub.Target.Username),
		"user": userHub.Target,
	})
}
