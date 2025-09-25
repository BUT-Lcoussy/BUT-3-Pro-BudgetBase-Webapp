package ressources

import (
	"bytes"
	"encoding/csv"
	"strings"
	"time"
)

// Filtre un CSV en ne gardant que les lignes dont la colonne "liste_de_dates"
// contient au moins une date dans l'intervalle [start, end].
func FilterCSVByDates(csvData []byte, start, end time.Time) []byte {
	reader := csv.NewReader(strings.NewReader(string(csvData)))
	reader.Comma = ';'
	allRows, _ := reader.ReadAll()

	if len(allRows) == 0 {
		return csvData
	}

	headers := allRows[0]
	dateColIndex := -1
	for i, h := range headers {
		if h == "liste_de_dates" {
			dateColIndex = i
			break
		}
	}
	if dateColIndex == -1 {
		return csvData
	}

	var filteredRows [][]string
	filteredRows = append(filteredRows, headers)

	for _, row := range allRows[1:] {
		if dateColIndex >= len(row) {
			continue
		}
		dateCell := row[dateColIndex] // exemple: "{04/02/2025,05/02/2025,07/02/2025}"
		dateCell = strings.Trim(dateCell, "{}")
		dates := strings.Split(dateCell, ",")

		include := false
		for _, d := range dates {
			d = strings.TrimSpace(d)
			if d == "" {
				continue
			}
			t, err := time.Parse("02/01/2006", d)
			if err != nil {
				continue
			}
			if (start.IsZero() || !t.Before(start)) && (end.IsZero() || !t.After(end)) {
				include = true
				break
			}
		}

		if include {
			filteredRows = append(filteredRows, row)
		}
	}

	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)
	writer.Comma = ';'
	writer.WriteAll(filteredRows)
	writer.Flush()
	return buf.Bytes()
}
