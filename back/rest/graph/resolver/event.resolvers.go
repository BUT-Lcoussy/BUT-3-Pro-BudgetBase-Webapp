package resolver

import (
	"context"
	"workbench/budgetBase/rest/graph/model"
)

// Organizer is the resolver for the organizer field.
func (r *eventResolver) Organizer(ctx context.Context, obj *model.Event) (*model.User, error) {
	user, err := r.Queries.GetUserByID(ctx, obj.OrganizerID)
	if err != nil {
		return nil, err
	}

	return sqlcUserToGraphUser(user), nil
}

// Participants is the resolver for the participants field.
func (r *eventResolver) Participants(ctx context.Context, obj *model.Event) ([]*model.User, error) {
	rows, err := r.Queries.GetUsersParticipantsByEventID(ctx, obj.ID)
	if err != nil {
		return nil, err
	}

	out := make([]*model.User, 0, len(rows))
	for _, u := range rows {
		out = append(out, sqlcUserToGraphUser(u))
	}
	return out, nil
}
