package models

import (
	"workbench/budgetBase/rest/ressources/crud/_extend"
)

type User struct {
	ID         string                       `json:"id"`
	Username   string                       `json:"username"`
	Password   string                       `json:"-"`
	Email      string                       `json:"email"`
	Role       string                       `json:"role"`
	CrudEngine *_extend.Extend[User, *User] `json:"-" db:"-"`
}

func (u *User) GetTableName() string                      { return "budgetbase.users" }
func (u *User) GetStructName() string                     { return "user" }
func (u *User) GetPKColumn() string                       { return "id" }
func (u *User) GetID() string                             { return u.ID }
func (u *User) SetID(id string)                           { u.ID = id }
func (u *User) SetCrud(crud *_extend.Extend[User, *User]) { u.CrudEngine = crud }
func (u *User) Crud() *_extend.Extend[User, *User]        { return u.CrudEngine }
