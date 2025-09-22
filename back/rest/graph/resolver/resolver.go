package resolver

import (
	"workbench/budgetBase/rest/graph/exec"
	"workbench/budgetBase/rest/queries"
)

//go:generate go run github.com/99designs/gqlgen generate
// This file will not be regenerated automatically.
//
// It serves as dependency injection for your app, add any dependencies you require here.

type Resolver struct {
	Queries *queries.Queries
}

func (r *Resolver) Event() exec.EventResolver { return &eventResolver{r} }
func (r *Resolver) Query() exec.QueryResolver { return &queryResolver{r} }
func (r *Resolver) User() exec.UserResolver   { return &userResolver{r} }

// func (r *Resolver) Mutation() exec.MutationResolver { return &mutationResolver{r} }

type eventResolver struct{ *Resolver }
type queryResolver struct{ *Resolver }
type userResolver struct{ *Resolver }

// type mutationResolver struct{ *Resolver }
