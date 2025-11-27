package models

import (
	"time"
	"workbench/budgetBase/rest/ressources/crud/_extend"
)

type Analysis struct {
	Year       string                               `json:"year" db:"year"`
	UpdatedAt  time.Time                            `json:"updated_at" db:"updated_at"`
	CreatedAt  time.Time                            `json:"created_at" db:"created_at"`
	Categories *[]AnalysisCategory                  `json:"categories" db:"-"`
	CrudEngine *_extend.Extend[Analysis, *Analysis] `json:"-" db:"-"`
}

func (a *Analysis) GetTableName() string                              { return "budgetbase.analysis" }
func (a *Analysis) GetStructName() string                             { return "analysis" }
func (a *Analysis) GetPKColumn() string                               { return "year" }
func (a *Analysis) GetID() string                                     { return a.Year }
func (a *Analysis) SetID(id string)                                   { a.Year = id }
func (a *Analysis) SetCrud(crud *_extend.Extend[Analysis, *Analysis]) { a.CrudEngine = crud }
func (a *Analysis) Crud() *_extend.Extend[Analysis, *Analysis]        { return a.CrudEngine }
