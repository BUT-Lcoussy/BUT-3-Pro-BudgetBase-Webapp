package _extend

import (
	"workbench/budgetBase/rest/ressources/crud/_default"
)

type ExtendedService interface {
	GetServiceStruct() any
}

type Extend[T any, PT interface {
	*T
	_default.DataModel
}] struct {
	*_default.DefaultCrud[T, PT]
}

func NewExtendCrud[T any, PT interface {
	*T
	_default.DataModel
}](target PT) *Extend[T, PT] {
	return &Extend[T, PT]{
		_default.NewDefaultCrud[T, PT](target),
	}
}

func (e *Extend[T, PT]) GetStructName() string {
	return e.Target.GetStructName()
}
