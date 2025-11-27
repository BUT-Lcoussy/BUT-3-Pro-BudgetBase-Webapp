package models

import (
	"workbench/budgetBase/rest/ressources/crud/_extend"
)

type Operation struct {
	EjID             *string                                `json:"ej_id" db:"ej_id"`
	MissionID        *string                                `json:"mission_id" db:"mission_id"`
	ID               string                                 `json:"id" db:"id"`
	Type             string                                 `json:"type" db:"type"`
	TypeID           string                                 `json:"type_id" db:"type_id"`
	Ae               string                                 `json:"ae" db:"ae"`
	Year             string                                 `json:"year" db:"year"`
	Operation        *OperationLink                         `json:"current_operation,omitempty" db:"-"`
	BudgetEntities   *[]OpBudgetEntity                      `json:"budget_entity,omitempty" db:"-"`
	AnalysisCategory *OpAnalysisCategory                    `json:"analysis_category,omitempty" db:"-"`
	crudEngine       *_extend.Extend[Operation, *Operation] `json:"-" db:"-"`
}

func (o *Operation) GetTableName() string                                { return "budgetbase.operation" }
func (o *Operation) GetStructName() string                               { return "operation" }
func (o *Operation) GetPKColumn() string                                 { return "id" }
func (o *Operation) GetID() string                                       { return o.ID }
func (o *Operation) SetID(id string)                                     { o.ID = id }
func (o *Operation) SetCrud(crud *_extend.Extend[Operation, *Operation]) { o.crudEngine = crud }
func (o *Operation) Crud() *_extend.Extend[Operation, *Operation]        { return o.crudEngine }
