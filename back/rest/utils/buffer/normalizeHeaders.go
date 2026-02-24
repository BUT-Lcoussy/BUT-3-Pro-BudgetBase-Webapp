package buffer

import (
	"strings"
	"unicode"

	"golang.org/x/text/unicode/norm"
)

func NormalizeHeader(s string) string {
	t := norm.NFD.String(s)
	var b strings.Builder
	for _, r := range t {
		if unicode.IsLetter(r) || unicode.IsDigit(r) || r == '_' {
			b.WriteRune(unicode.ToLower(r))
		} else if unicode.IsSpace(r) {
			b.WriteRune('_')
		}
	}
	return b.String()
}
