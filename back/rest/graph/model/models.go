package model

import (
	"bytes"
	"fmt"
	"io"
	"strconv"
)

type Node interface {
	IsNode()
	GetID() string
}

type SearchResult interface {
	IsSearchResult()
}

type Query struct {
}

type DateRange struct {
	Start string `json:"start"`
	End   string `json:"end"`
}

type EventCategory string

const (
	EventCategorySocial EventCategory = "SOCIAL"
	EventCategoryTech   EventCategory = "TECH"
	EventCategoryMeetup EventCategory = "MEETUP"
	EventCategoryOther  EventCategory = "OTHER"
)

var AllEventCategory = []EventCategory{
	EventCategorySocial,
	EventCategoryTech,
	EventCategoryMeetup,
	EventCategoryOther,
}

func (e EventCategory) IsValid() bool {
	switch e {
	case EventCategorySocial, EventCategoryTech, EventCategoryMeetup, EventCategoryOther:
		return true
	}
	return false
}

func (e EventCategory) String() string {
	return string(e)
}

func (e *EventCategory) UnmarshalGQL(v any) error {
	str, ok := v.(string)
	if !ok {
		return fmt.Errorf("enums must be strings")
	}

	*e = EventCategory(str)
	if !e.IsValid() {
		return fmt.Errorf("%s is not a valid EventCategory", str)
	}
	return nil
}

func (e EventCategory) MarshalGQL(w io.Writer) {
	fmt.Fprint(w, strconv.Quote(e.String()))
}

func (e *EventCategory) UnmarshalJSON(b []byte) error {
	s, err := strconv.Unquote(string(b))
	if err != nil {
		return err
	}
	return e.UnmarshalGQL(s)
}

func (e EventCategory) MarshalJSON() ([]byte, error) {
	var buf bytes.Buffer
	e.MarshalGQL(&buf)
	return buf.Bytes(), nil
}
