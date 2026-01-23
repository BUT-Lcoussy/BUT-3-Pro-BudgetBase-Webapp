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

type CreateUserInput struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
	Email    string `json:"email"`
	Role     string `json:"role"`
}

func CreateUser(c *gin.Context) {
	var input CreateUserInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hash, _ := authentication.HashPassword(input.Password)
	role := input.Role
	if role == "" {
		role = "guest"
	}

	userHub := hub.GetContextHub[user.UserExtend](c, "user")
	userHub.Target = &models.User{
		Username: input.Username,
		Password: hash,
		Email:    input.Email,
		Role:     role,
	}

	if err := userHub.Create(c, userHub.Pool); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": fmt.Errorf("can't create user %s: %w", input.Username, err),
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"msg": fmt.Sprintf(`User %s Created`, userHub.Target.Username)})
}
