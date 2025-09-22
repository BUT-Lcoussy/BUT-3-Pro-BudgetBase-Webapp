package model

type User struct {
	ID                  string   `json:"id" gorm:"primary_key"`
	Name                string   `json:"name"`
	OrganizedEvents     []*Event `json:"organizedEvents"`
	ParticipatingEvents []*Event `json:"participatingEvents"`
}

func (User) IsNode()         {}
func (u User) GetID() string { return u.ID }
func (User) IsSearchResult() {}
