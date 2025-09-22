package resolver

import (
	"context"
	"workbench/budgetBase/rest/graph/model"
)

// OrganizedEvents is the resolver for the organizedEvents field.
func (r *userResolver) OrganizedEvents(ctx context.Context, obj *model.User) ([]*model.Event, error) {
	rows, err := r.Queries.GetEventsOrganizedByUserID(ctx, obj.ID)
	if err != nil {
		return nil, err
	}

	out := make([]*model.Event, 0, len(rows))
	for _, e := range rows {
		out = append(out, sqlcEventToGraphEvent(e))
	}
	return out, nil
}

// ParticipatingEvents is the resolver for the participatingEvents field.
func (r *userResolver) ParticipatingEvents(ctx context.Context, obj *model.User) ([]*model.Event, error) {
	rows, err := r.Queries.GetEventsParticipatedByUserID(ctx, obj.ID)
	if err != nil {
		return nil, err
	}

	out := make([]*model.Event, 0, len(rows))
	for _, e := range rows {
		out = append(out, sqlcEventToGraphEvent(e))
	}
	return out, nil
}
