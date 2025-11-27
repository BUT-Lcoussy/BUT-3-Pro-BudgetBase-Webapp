package analysis

import (
	"workbench/budgetBase/rest/ressources/crud/_extend"
	"workbench/budgetBase/rest/ressources/models"
)

type AnalysisExtend struct {
	*_extend.Extend[models.Analysis, *models.Analysis]
}

func NewAnalysisExtend() *AnalysisExtend {
	return &AnalysisExtend{
		_extend.NewExtendCrud[models.Analysis, *models.Analysis](&models.Analysis{}),
	}
}
