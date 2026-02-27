package buffer

import (
	"bytes"
	"context"
	"encoding/csv"
	"fmt"
	"log"
	"strings"
	"unicode"
	"workbench/budgetBase/rest/connect"
)

func InsertDataInTable(table string, Buf []byte) error {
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
			s := strings.TrimSpace(val)
			if cols[i] == "liste_de_dates" {
				s = strings.Trim(s, "[]")
				s = strings.ReplaceAll(s, "'", "")
				s = strings.Map(func(r rune) rune {
					if unicode.IsSpace(r) {
						return -1
					}
					return r
				}, s)
				if s == "" {
					row[i] = nil
				} else {
					row[i] = "{" + s + "}"
				}
				continue
			}
			if s == "" {
				row[i] = nil
			} else {
				row[i] = s
			}
		}
		rows = append(rows, row)
	}

	return InsertRowsByTransaction(table, cols, rows)
}

func InsertRowsByTransaction(table string, columns []string, rows [][]interface{}) error {
	pool := connect.GetPool()
	ctx := context.Background()

	if len(rows) == 0 {
		return nil
	}

	placeholders := make([]string, len(columns))
	for i := range columns {
		placeholders[i] = fmt.Sprintf("$%d", i+1)
	}

	query := fmt.Sprintf(
		`INSERT INTO budgetbase.%s (%s) VALUES (%s) ON CONFLICT DO NOTHING`,
		table,
		strings.Join(columns, ", "),
		strings.Join(placeholders, ", "),
	)

	for i, row := range rows {

		tx, err := pool.Begin(ctx)
		if err != nil {
			log.Printf("cannot start transaction for row %d: %v", i+1, err)
			continue
		}

		_, err = tx.Exec(ctx, query, row...)
		if err != nil {
			log.Printf("row %d failed for table %s: %v", i+1, table, err)
			_ = tx.Rollback(ctx)
			continue
		}

		if err := tx.Commit(ctx); err != nil {
			log.Printf("commit failed for row %d (table %s): %v", i+1, table, err)
		}
	}

	return nil
}
