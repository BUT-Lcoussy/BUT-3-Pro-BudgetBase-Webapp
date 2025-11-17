package ressources

import (
	"bytes"
	"context"
	"encoding/csv"
	"fmt"
	"log"
	"net/http"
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

func GetTableFileBuffer(ctx *gin.Context, Filename string) []byte {
	Buf := []byte{}
	file, err := ctx.FormFile(Filename)
	if err == nil {
		f, _ := file.Open()
		defer f.Close()
		var uploadedData bytes.Buffer
		uploadedData.ReadFrom(f)
		Buf = uploadedData.Bytes()
	}

	dbData, err := ReadTableCSV(Filename)
	if err != nil {
		log.Println("❌ cannot read table ", Filename, " : ", err)
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "cannot read table"})
		return nil
	}

	if len(Buf) == 0 {
		Buf = dbData
	} else {
		Buf = append(dbData, Buf...)
	}

	return Buf
}
