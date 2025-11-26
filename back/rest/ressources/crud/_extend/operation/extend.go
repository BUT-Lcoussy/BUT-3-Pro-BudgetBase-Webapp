package operation

import (
	"workbench/budgetBase/rest/ressources/crud/_extend"
	"workbench/budgetBase/rest/ressources/models"
)

type OperationExtend struct {
	*_extend.Extend[models.Operation, *models.Operation]
}

func NewOperationExtend() *OperationExtend {
	return &OperationExtend{
		_extend.NewExtendCrud[models.Operation, *models.Operation](&models.Operation{}),
	}
}
