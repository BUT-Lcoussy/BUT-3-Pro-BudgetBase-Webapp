package fetchanalyse

import (
	"encoding/csv"
	"fmt"
	"net/http"
	"net/url"
	"strconv"
	"strings"

	"workbench/budgetBase/rest/connect"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

func ExportEjCSV(c *gin.Context) {
	year := c.Param("year")
	bes := decodeBeParams(c.QueryArray("be"))

	ejRows, err := listEjForExport(c, year, bes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": fmt.Errorf("export ej failed: %w", err)})
		return
	}

	filename := fmt.Sprintf("export_ej_%s.csv", year)
	writeEjCSV(c, filename, ejRows)
}

func ExportMissionCSV(c *gin.Context) {
	year := c.Param("year")
	bes := decodeBeParams(c.QueryArray("be"))

	missionRows, err := listMissionForExport(c, year, bes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": fmt.Errorf("export mission failed: %w", err)})
		return
	}

	filename := fmt.Sprintf("export_missions_%s.csv", year)
	writeMissionCSV(c, filename, missionRows)
}

func decodeBeParams(bes []string) []string {
	decoded := make([]string, 0, len(bes))
	for _, be := range bes {
		unescaped, err := url.QueryUnescape(be)
		if err != nil {
			decoded = append(decoded, be)
			continue
		}
		decoded = append(decoded, unescaped)
	}
	return decoded
}

func listEjForExport(c *gin.Context, year string, bes []string) ([]models.Ej, error) {
	pool := connect.GetPool()
	ctx := c.Request.Context()

	var (
		query string
		rows  pgx.Rows
		err   error
	)

	if len(bes) > 0 {
		query = `
			SELECT DISTINCT ej.*
			FROM budgetbase.ej ej
			JOIN budgetbase.operation op ON op.ej_id = ej.numero_ej
			JOIN budgetbase.op_budget_entity opbe ON opbe.op_id = op.id
			WHERE op.year = $1 AND opbe.be_id = ANY($2)
		`
		rows, err = pool.Query(ctx, query, year, bes)
	} else {
		query = `
			SELECT ej.*
			FROM budgetbase.ej ej
			JOIN budgetbase.operation op ON op.ej_id = ej.numero_ej
			WHERE op.year = $1
		`
		rows, err = pool.Query(ctx, query, year)
	}
	if err != nil {
		return nil, fmt.Errorf("query ej export: %w", err)
	}
	defer rows.Close()

	ejRows, err := pgx.CollectRows(rows, pgx.RowToStructByName[models.Ej])
	if err != nil {
		return nil, fmt.Errorf("collect ej export rows: %w", err)
	}
	return ejRows, nil
}

func listMissionForExport(c *gin.Context, year string, bes []string) ([]models.Mission, error) {
	pool := connect.GetPool()
	ctx := c.Request.Context()

	var (
		query string
		rows  pgx.Rows
		err   error
	)

	if len(bes) > 0 {
		query = `
			SELECT DISTINCT m.*
			FROM budgetbase.mission m
			JOIN budgetbase.operation op ON op.mission_id = m.mission
			JOIN budgetbase.op_budget_entity opbe ON opbe.op_id = op.id
			WHERE op.year = $1 AND opbe.be_id = ANY($2)
		`
		rows, err = pool.Query(ctx, query, year, bes)
	} else {
		query = `
			SELECT m.*
			FROM budgetbase.mission m
			JOIN budgetbase.operation op ON op.mission_id = m.mission
			WHERE op.year = $1
		`
		rows, err = pool.Query(ctx, query, year)
	}
	if err != nil {
		return nil, fmt.Errorf("query mission export: %w", err)
	}
	defer rows.Close()

	missionRows, err := pgx.CollectRows(rows, pgx.RowToStructByName[models.Mission])
	if err != nil {
		return nil, fmt.Errorf("collect mission export rows: %w", err)
	}
	return missionRows, nil
}

func writeEjCSV(c *gin.Context, filename string, rows []models.Ej) {
	c.Header("Content-Type", "text/csv")
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=%s", filename))
	c.Status(http.StatusOK)

	writer := csv.NewWriter(c.Writer)
	_ = writer.Write([]string{
		"numero_ej",
		"date_creation",
		"etat",
		"fournisseur",
		"libelle",
		"liste_de_dates",
		"marche",
		"invest",
		"ae",
		"cp",
		"reste_a_payer",
		"ej_ht",
		"ej_ttc",
		"sf_ht",
		"sf_ttc",
		"fact_ht",
		"fact_ttc",
		"imputations_comptables",
		"operations",
		"ope_date_fin_paie",
		"codes_nacres",
		"code_analytique",
	})

	for _, ej := range rows {
		_ = writer.Write([]string{
			ej.NumeroEj,
			ej.DateCreation,
			ej.Etat,
			ej.Fournisseur,
			ej.Libelle,
			strings.Join(ej.ListeDeDates, " | "),
			ej.Marche,
			ej.Invest,
			strconv.FormatFloat(ej.Ae, 'f', -1, 64),
			ej.Cp,
			ej.ResteAPayer,
			ej.EjHT,
			ej.EjTTC,
			ej.SfHT,
			ej.SfTTC,
			ej.FactHT,
			ej.FactTTC,
			ej.ImputationsCompt,
			ej.Operations,
			ej.OpeDateFinPaie,
			ej.CodesNacres,
			ej.CodeAnalytique,
		})
	}
	writer.Flush()
}

func writeMissionCSV(c *gin.Context, filename string, rows []models.Mission) {
	c.Header("Content-Type", "text/csv")
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=%s", filename))
	c.Status(http.StatusOK)

	writer := csv.NewWriter(c.Writer)
	_ = writer.Write([]string{
		"exercice",
		"mission",
		"libelle",
		"motif",
		"liste_de_dates",
		"missionnaire",
		"montant",
		"date_debut",
		"date_fin",
		"operation",
		"date_fin_paie",
	})

	for _, mission := range rows {
		_ = writer.Write([]string{
			mission.Exercice,
			mission.Mission,
			mission.Libelle,
			mission.Motif,
			strings.Join(mission.ListeDeDates, " | "),
			mission.Missionnaire,
			strconv.FormatFloat(mission.Montant, 'f', -1, 64),
			mission.DateDebut,
			mission.DateFin,
			mission.Operation,
			mission.DateFinPaie,
		})
	}
	writer.Flush()
}
