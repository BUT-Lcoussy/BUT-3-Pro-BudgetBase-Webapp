package models

import (
	"workbench/budgetBase/rest/ressources/crud/_extend"
)

type BudgetEntity struct {
	ID         string                         `json:"id" db:"id"`
	Crb        string                         `json:"crb" db:"crb"`
	So         string                         `json:"so" db:"so"`
	SubSO      string                         `json:"sub_so" db:"sub_so"`
	crudEngine *_extend.Extend[*BudgetEntity] `json:"-" db:"-"`
}

func (b *BudgetEntity) GetTableName() string                        { return "budgetbase.budget_entity" }
func (b *BudgetEntity) GetStructName() string                       { return "budget_entity" }
func (b *BudgetEntity) GetPKColumn() string                         { return "id" }
func (b *BudgetEntity) GetID() string                               { return b.ID }
func (b *BudgetEntity) SetID(id string)                             { b.ID = id }
func (b *BudgetEntity) SetCrud(crud *_extend.Extend[*BudgetEntity]) { b.crudEngine = crud }
func (b *BudgetEntity) Crud() *_extend.Extend[*BudgetEntity]        { return b.crudEngine }
