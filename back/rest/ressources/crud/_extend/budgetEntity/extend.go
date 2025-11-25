package budgetentity

import (
	"workbench/budgetBase/rest/ressources/crud/_extend"
	"workbench/budgetBase/rest/ressources/models"
)

type BudgetEntityExtend struct {
	*_extend.Extend[*models.BudgetEntity]
}

func NewBudgetEntityExtend() *BudgetEntityExtend {
	return &BudgetEntityExtend{
		_extend.NewExtendCrud(&models.BudgetEntity{}),
	}
}
