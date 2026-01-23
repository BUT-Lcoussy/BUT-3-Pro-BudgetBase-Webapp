package models

import (
	"strconv"
	"time"
	"workbench/budgetBase/rest/ressources/crud/_extend"
)

type User struct {
	ID         int64                        `json:"id" db:"id"`
	Username   string                       `json:"username" db:"username"`
	Password   string                       `json:"-" db:"password_hash"`
	Email      string                       `json:"email" db:"email"`
	Role       string                       `json:"role" db:"role"`
	CreatedAt  time.Time                    `json:"created_at" db:"created_at"`
	CrudEngine *_extend.Extend[User, *User] `json:"-" db:"-"`
}

func (u *User) GetTableName() string                      { return "budgetbase.users" }
func (u *User) GetStructName() string                     { return "user" }
func (u *User) GetPKColumn() string                       { return "id" }
func (u *User) GetID() string                             { return strconv.FormatInt(u.ID, 10) }
func (u *User) SetID(id string)                           { u.ID, _ = strconv.ParseInt(id, 10, 64) }
func (u *User) SetCrud(crud *_extend.Extend[User, *User]) { u.CrudEngine = crud }
func (u *User) Crud() *_extend.Extend[User, *User]        { return u.CrudEngine }
