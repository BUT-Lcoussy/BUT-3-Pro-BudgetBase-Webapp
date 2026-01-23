package user

import (
	"workbench/budgetBase/rest/ressources/crud/_extend"
	"workbench/budgetBase/rest/ressources/models"
)

type UserExtend struct {
	*_extend.Extend[models.User, *models.User]
}

func NewUserExtend() *UserExtend {
	return &UserExtend{
		_extend.NewExtendCrud[models.User, *models.User](&models.User{}),
	}
}
