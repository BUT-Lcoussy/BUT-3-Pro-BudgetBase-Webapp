package model

type Event struct {
	ID             string        `json:"id" gorm:"primary_key"`
	Title          string        `json:"title"`
	Category       EventCategory `json:"category"`
	DateRange      *DateRange    `json:"dateRange"`
	Date           *string       `json:"date,omitempty"`
	OrganizerID    string        `json:"-"`
	ParticipantIDs []string      `json:"-"`
}

func (Event) IsNode()         {}
func (e Event) GetID() string { return e.ID }
func (Event) IsSearchResult() {}
