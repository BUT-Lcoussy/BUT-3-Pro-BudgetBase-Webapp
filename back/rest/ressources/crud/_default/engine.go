package _default

import (
	"context"
	"reflect"
	"workbench/budgetBase/rest/connect"

	"github.com/jackc/pgx/v5/pgxpool"
)

type DataModel interface {
	GetTableName() string
	GetStructName() string
	GetPKColumn() string
	GetID() string
	SetID(id string)
}

type DefaultCrud[T DataModel] struct {
	Target T
	Pool   *pgxpool.Pool
	Ctx    context.Context
}

func NewDefaultCrud[T DataModel](target T) *DefaultCrud[T] {
	return &DefaultCrud[T]{
		Target: target,
		Pool:   connect.GetPool(),
		Ctx:    context.Background(),
	}
}

func extractTagsAndValues(model interface{}) ([]string, []interface{}) {
	val := reflect.ValueOf(model)
	if val.Kind() == reflect.Ptr {
		val = val.Elem()
	}
	typ := val.Type()

	var cols []string
	var values []interface{}

	for i := 0; i < val.NumField(); i++ {
		field := typ.Field(i)
		tag := field.Tag.Get("db")

		if tag != "" && tag != "-" {
			cols = append(cols, tag)
			values = append(values, val.Field(i).Interface())
		}
	}
	return cols, values
}
