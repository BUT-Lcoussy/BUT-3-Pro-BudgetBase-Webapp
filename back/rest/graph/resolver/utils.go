package resolver

import (
	"workbench/budgetBase/rest/graph/model"
	"workbench/budgetBase/rest/queries"
)

func sqlcEventToGraphEvent(e queries.Event) *model.Event {
	return &model.Event{
		ID:       e.ID,
		Title:    e.Title,
		Category: model.EventCategory(e.Category),
		DateRange: &model.DateRange{
			Start: e.StartDate.Format("2006-01-02"),
			End:   e.EndDate.Format("2006-01-02"),
		},
		Date:        strPtr(e.StartDate.Format("2006-01-02")), // champ déprécié
		OrganizerID: e.OrganizerID,
	}
}

func sqlcUserToGraphUser(u queries.User) *model.User {
	return &model.User{
		ID:   u.ID,
		Name: u.Name,
		// OrganizedEvents et ParticipatingEvents seront remplis par les resolvers
	}
}

func strPtr(s string) *string {
	return &s
}
