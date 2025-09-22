package resolver

import (
	"context"
	"strings"
	"workbench/budgetBase/rest/graph/model"
)

func (r *queryResolver) Users(ctx context.Context) ([]*model.User, error) {
	rows, err := r.Queries.ListUsers(ctx)
	if err != nil {
		return nil, err
	}

	out := make([]*model.User, 0, len(rows))
	for _, u := range rows {
		out = append(out, &model.User{
			ID:   u.ID,
			Name: u.Name,
		})
	}
	return out, nil
}

func (r *queryResolver) Events(ctx context.Context) ([]*model.Event, error) {
	rows, err := r.Queries.ListEvents(ctx)
	if err != nil {
		return nil, err
	}

	out := make([]*model.Event, 0, len(rows))
	for _, e := range rows {
		out = append(out, sqlcEventToGraphEvent(e))
	}
	return out, nil
}

// Search is the resolver for the search field.
func (r *queryResolver) Search(ctx context.Context, term string) ([]model.SearchResult, error) {
	if len(term) == 0 || strings.TrimSpace(term) == "" {
		return []model.SearchResult{}, nil
	}

	var results []model.SearchResult

	// Cherche les utilisateurs
	users, err := r.Queries.SearchUsersByName(ctx, term)

	if err != nil {
		return nil, err
	}

	for _, u := range users {
		results = append(results, sqlcUserToGraphUser(u))
	}

	// Cherche les événements
	events, err := r.Queries.SearchEventsByTitle(ctx, term)

	if err != nil {
		return nil, err
	}
	for _, e := range events {
		results = append(results, sqlcEventToGraphEvent(e))
	}

	return results, nil
}
