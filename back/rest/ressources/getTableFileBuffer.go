package ressources

import (
	"bytes"
	"context"
	"encoding/csv"
	"fmt"
	"workbench/budgetBase/rest/connect"

	"github.com/gin-gonic/gin"
)

func ReadTableCSV(table string) ([]byte, error) {
	pool := connect.GetPool()

	rows, err := pool.Query(context.Background(), "SELECT * FROM budgetbase."+table)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	cols := rows.FieldDescriptions()
	buf := &bytes.Buffer{}
	writer := csv.NewWriter(buf)
	writer.Comma = ';'
	header := make([]string, len(cols))
	for i, col := range cols {
		header[i] = string(col.Name)
	}
	writer.Write(header)
	for rows.Next() {
		values, _ := rows.Values()
		row := make([]string, len(values))
		for i, v := range values {
			if v != nil {
				row[i] = fmt.Sprintf("%v", v)
			}
		}
		writer.Write(row)
	}
	writer.Flush()
	return buf.Bytes(), nil
}

func ReadUploadedCSV(ctx *gin.Context, filename string) ([]byte, error) {
	file, err := ctx.FormFile(filename)
	if err != nil {
		return nil, nil
	}

	f, err := file.Open()
	if err != nil {
		return nil, err
	}
	defer f.Close()

	var buf bytes.Buffer
	buf.ReadFrom(f)

	data := buf.Bytes()

	data = bytes.TrimPrefix(data, []byte{0xEF, 0xBB, 0xBF})

	return data, nil
}

// func GetTableFileBuffer(ctx *gin.Context, Filename string) []byte {
// 	Buf := []byte{}
// 	file, err := ctx.FormFile(Filename)
// 	if err == nil {
// 		f, _ := file.Open()
// 		defer f.Close()
// 		var uploadedData bytes.Buffer
// 		uploadedData.ReadFrom(f)
// 		Buf = uploadedData.Bytes()
// 	}

// 	dbData, err := ReadTableCSV(Filename)
// 	if err != nil {
// 		log.Println("❌ cannot read table ", Filename, " : ", err)
// 		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "cannot read table"})
// 		return nil
// 	}

// 	if len(Buf) == 0 {
// 		Buf = dbData
// 	} else {
// 		Buf = append(dbData, Buf...)
// 	}

// 	return Buf
// }

// func ConcatCSV(dbBuf []byte, uploadedBuf []byte) ([]byte, error) {
// 	rDB := csv.NewReader(bytes.NewReader(dbBuf))
// 	rDB.Comma = ';'

// 	rUp := csv.NewReader(bytes.NewReader(uploadedBuf))
// 	rUp.Comma = ';'

// 	// --- Lire DB ---
// 	dbRecords, err := rDB.ReadAll()
// 	if err != nil {
// 		return nil, fmt.Errorf("invalid DB CSV: %w", err)
// 	}
// 	if len(dbRecords) == 0 {
// 		return nil, fmt.Errorf("empty DB CSV")
// 	}

// 	headers := dbRecords[0]

// 	// --- Lire upload ---
// 	upRecords := [][]string{}
// 	if len(uploadedBuf) > 0 {
// 		recs, err := rUp.ReadAll()
// 		if err != nil {
// 			return nil, fmt.Errorf("invalid uploaded CSV: %w", err)
// 		}

// 		if len(recs) > 0 {
// 			// Vérification header identique
// 			if len(recs[0]) == len(headers) {
// 				// OK -> on enlève le header uploadé
// 				upRecords = recs[1:]
// 			} else {
// 				// Headers différents => normaliser ?
// 				// ICI on ignore le header uploadé et essaye de mapper la longueur
// 				upRecords = recs
// 			}
// 		}
// 	}

// 	// --- Construire le CSV final ---
// 	var out bytes.Buffer
// 	w := csv.NewWriter(&out)
// 	w.Comma = ';'

// 	// header DB
// 	w.Write(headers)

// 	// lignes DB
// 	for _, row := range dbRecords[1:] {
// 		w.Write(row)
// 	}

// 	// lignes upload (si même structure)
// 	for _, row := range upRecords {
// 		if len(row) == len(headers) {
// 			w.Write(row)
// 		}
// 	}

// 	w.Flush()
// 	return out.Bytes(), nil
// }
