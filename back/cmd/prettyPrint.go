package cmd

import "encoding/json"

func PrettyPrint(i interface{}) string {
	s, _ := json.MarshalIndent(i, "", "\t")
	return string(s)
}

func SlicePrettyPrint[T any](i []T) []string {
	var sl []string
	for _, v := range i {
		s, _ := json.MarshalIndent(v, "", "\t")
		sl = append(sl, string(s))
	}
	return sl
}
