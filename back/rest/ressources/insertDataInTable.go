package ressources

import (
	"bytes"
	"context"
	"encoding/csv"
	"log"
	"strings"
	"workbench/budgetBase/rest/connect"

	"github.com/jackc/pgx/v5"
)

func InsertDataInTable(table string, Buf []byte) error {
	pool := connect.GetPool()

	if len(Buf) == 0 {
		return nil
	}

	r := csv.NewReader(bytes.NewReader(Buf))
	r.Comma = ';'
	records, err := r.ReadAll()
	if err != nil {
		return err
	}
	if len(records) < 2 {
		return nil
	}

	cols := make([]string, len(records[0]))
	for i, h := range records[0] {
		cols[i] = NormalizeHeader(h)
	}

	rows := make([][]interface{}, 0, len(records)-1)
	for _, rec := range records[1:] {
		row := make([]interface{}, len(rec))
		for i, val := range rec {
			s := val
			if cols[i] == "liste_de_dates" {
				s = strings.Trim(s, "[]")
				s = strings.ReplaceAll(s, "'", "")
				s = strings.ReplaceAll(s, " ", "")
				s = "{" + s + "}"
			}
			row[i] = s
		}
		rows = append(rows, row)
	}

	_, err = pool.CopyFrom(
		context.Background(),
		pgx.Identifier{"budgetbase", table},
		cols,
		pgx.CopyFromRows(rows),
	)
	if err != nil {
		log.Printf("❌ insert %s: %v", table, err)
	}
	return err
}
