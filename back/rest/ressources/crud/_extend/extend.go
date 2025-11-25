package _extend

import (
	"workbench/budgetBase/rest/ressources/crud/_default"
)

type ExtendedService interface {
	GetServiceStruct() any
}

type Extend[T _default.DataModel] struct {
	*_default.DefaultCrud[T]
}

func NewExtendCrud[T _default.DataModel](target T) *Extend[T] {
	return &Extend[T]{
		_default.NewDefaultCrud(target),
	}
}

func (e *Extend[T]) GetTableName() string {
	return e.Target.GetTableName()
}
