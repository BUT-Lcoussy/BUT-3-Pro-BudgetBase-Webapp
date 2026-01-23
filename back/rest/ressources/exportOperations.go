package ressources

import (
	"context"
	"encoding/csv"
	"fmt"
	"net/http"
	"workbench/budgetBase/rest/connect"
	opExt "workbench/budgetBase/rest/ressources/crud/_extend/operation"
)

func ExportMissionsCSV(w http.ResponseWriter, r *http.Request) {
	year := r.URL.Query().Get("year")

	w.Header().Set("Content-Type", "text/csv")
	w.Header().Set("Content-Disposition", `attachment; filename="missions.csv"`)

	writer := csv.NewWriter(w)
	defer writer.Flush()

	headers := []string{
		"id",
		"year",
		"ae",
		"categorie",
	}
	_ = writer.Write(headers)

	ext := &opExt.OperationExtend{}
	ops, err := ext.ListByDate(context.Background(), connect.GetPool(), year)
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}

	for _, o := range ops {
		if o.Type != "mission" {
			continue
		}

		category := ""
		if o.AnalysisCategory != nil {
			category = o.AnalysisCategory.AnalysisCategory.Category
		}

		writer.Write([]string{
			o.ID,
			o.Year,
			fmt.Sprintf("%f", o.Ae),
			category,
		})
	}
}

func ExportEjCSV(w http.ResponseWriter, r *http.Request) {
	year := r.URL.Query().Get("year")

	w.Header().Set("Content-Type", "text/csv")
	w.Header().Set("Content-Disposition", `attachment; filename="ej.csv"`)

	writer := csv.NewWriter(w)
	defer writer.Flush()

	headers := []string{
		"id",
		"year",
		"ae",
		"categorie",
	}
	_ = writer.Write(headers)

	ext := &opExt.OperationExtend{}
	ops, err := ext.ListByDate(context.Background(), connect.GetPool(), year)
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}

	for _, o := range ops {
		if o.Type != "ej" {
			continue
		}

		category := ""
		if o.AnalysisCategory != nil {
			category = o.AnalysisCategory.AnalysisCategory.Category
		}

		writer.Write([]string{
			o.ID,
			o.Year,
			fmt.Sprintf("%f", o.Ae),
			category,
		})
	}
}
