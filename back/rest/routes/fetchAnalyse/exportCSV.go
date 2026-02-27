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

type EjExport struct {
	models.Ej
	EntitesBud          string `db:"entites_bud"`
	EntitesBudSsMontant string `db:"entites_bud_ss_montant"`
	Categorie           string `db:"categorie"`
}

type MissionExport struct {
	models.Mission
	EntitesBud          string `db:"entites_bud"`
	EntitesBudSsMontant string `db:"entites_bud_ss_montant"`
	Categorie           string `db:"categorie"`
}

func ExportEjCSV(c *gin.Context) {
	year := c.Param("year")
	bes := decodeBeParams(c.QueryArray("be"))

	ejRows, err := listEjForExport(c, year, bes)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur export EJ", "details": err.Error()})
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
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur export Mission", "details": err.Error()})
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

func listEjForExport(c *gin.Context, year string, bes []string) ([]EjExport, error) {
	pool := connect.GetPool()
	ctx := c.Request.Context()

	query := `
		SELECT 
			ej.numero_ej, 
			COALESCE(ej.date_creation, '') as date_creation, 
			COALESCE(ej.etat, '') as etat, 
			COALESCE(ej.fournisseur, '') as fournisseur, 
			COALESCE(ej.libelle, '') as libelle, 
			ej.liste_de_dates, 
			COALESCE(ej.marche, '') as marche, 
			COALESCE(ej.invest, '') as invest,
			NULLIF(REPLACE(ej.ae, ',', '.'), '')::double precision as ae, 
			COALESCE(ej.cp, '') as cp, 
			COALESCE(ej.reste_a_payer, '') as reste_a_payer, 
			COALESCE(ej.ej_ht, '') as ej_ht, 
			COALESCE(ej.ej_ttc, '') as ej_ttc, 
			COALESCE(ej.sf_ht, '') as sf_ht, 
			COALESCE(ej.sf_ttc, '') as sf_ttc, 
			COALESCE(ej.fact_ht, '') as fact_ht, 
			COALESCE(ej.fact_ttc, '') as fact_ttc, 
			COALESCE(ej.imputations_comptables, '') as imputations_comptables, 
			COALESCE(ej.operations, '') as operations, 
			COALESCE(ej.ope_date_fin_paie, '') as ope_date_fin_paie, 
			COALESCE(ej.codes_nacres, '') as codes_nacres, 
			COALESCE(ej.code_analytique, '') as code_analytique,
			COALESCE(STRING_AGG(DISTINCT ac.category::TEXT, ', '), 'Non catégorisé') as categorie,
			COALESCE(STRING_AGG(be.crb || '/' || be.so || '/' || be.sub_so || ' (AE:' || opbe.ae || ')', ', '), '') as entites_bud,
			COALESCE(STRING_AGG(be.crb || '/' || be.so || '/' || be.sub_so, ', '), '') as entites_bud_ss_montant
		FROM budgetbase.ej ej
		JOIN budgetbase.operation op ON op.ej_id = ej.numero_ej
		LEFT JOIN budgetbase.op_budget_entity opbe ON opbe.op_id = op.id
		LEFT JOIN budgetbase.budget_entity be ON be.id = opbe.be_id
		LEFT JOIN budgetbase.op_analysis_category opac ON opac.op_id = op.id
		LEFT JOIN budgetbase.analysis_category ac ON ac.id = opac.ac_id
		WHERE op.year = $1
	`

	if len(bes) > 0 {
		query += ` AND opbe.be_id = ANY($2) `
	}
	query += ` GROUP BY ej.numero_ej, ej.date_creation, ej.etat, ej.fournisseur, ej.libelle, ej.liste_de_dates, ej.marche, ej.invest, ej.ae, ej.cp, ej.reste_a_payer, ej.ej_ht, ej.ej_ttc, ej.sf_ht, ej.sf_ttc, ej.fact_ht, ej.fact_ttc, ej.imputations_comptables, ej.operations, ej.ope_date_fin_paie, ej.codes_nacres, ej.code_analytique`

	var rows pgx.Rows
	var err error
	if len(bes) > 0 {
		rows, err = pool.Query(ctx, query, year, bes)
	} else {
		rows, err = pool.Query(ctx, query, year)
	}
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	return pgx.CollectRows(rows, pgx.RowToStructByName[EjExport])
}

func listMissionForExport(c *gin.Context, year string, bes []string) ([]MissionExport, error) {
	pool := connect.GetPool()
	ctx := c.Request.Context()

	query := `
		SELECT 
			m.exercice, m.mission, m.id, 
			COALESCE(m.libelle, '') as libelle, 
			COALESCE(m.motif, '') as motif, 
			m.liste_de_dates, 
			COALESCE(m.missionnaire, '') as missionnaire, 
			NULLIF(REPLACE(m.montant, ',', '.'), '')::double precision as montant, 
			COALESCE(m.date_debut, '') as date_debut, 
			COALESCE(m.date_fin, '') as date_fin, 
			COALESCE(m.operation, '') as operation, 
			COALESCE(m.date_fin_paie, '') as date_fin_paie,
			COALESCE(STRING_AGG(DISTINCT ac.category::TEXT, ', '), 'Non catégorisé') as categorie,
			COALESCE(STRING_AGG(be.crb || '/' || be.so || '/' || be.sub_so || ' (AE:' || opbe.ae || ')', ', '), '') as entites_bud,
			COALESCE(STRING_AGG(be.crb || '/' || be.so || '/' || be.sub_so, ', '), '') as entites_bud_ss_montant
		FROM budgetbase.mission m
		JOIN budgetbase.operation op ON op.mission_id = m.id
		LEFT JOIN budgetbase.op_budget_entity opbe ON opbe.op_id = op.id
		LEFT JOIN budgetbase.budget_entity be ON be.id = opbe.be_id
		LEFT JOIN budgetbase.op_analysis_category opac ON opac.op_id = op.id
		LEFT JOIN budgetbase.analysis_category ac ON ac.id = opac.ac_id
		WHERE op.year = $1
	`

	if len(bes) > 0 {
		query += ` AND opbe.be_id = ANY($2) `
	}
	query += ` GROUP BY m.exercice, m.mission, m.id, m.libelle, m.motif, m.liste_de_dates, m.missionnaire, m.montant, m.date_debut, m.date_fin, m.operation, m.date_fin_paie`

	var rows pgx.Rows
	var err error
	if len(bes) > 0 {
		rows, err = pool.Query(ctx, query, year, bes)
	} else {
		rows, err = pool.Query(ctx, query, year)
	}
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	return pgx.CollectRows(rows, pgx.RowToStructByName[MissionExport])
}

func writeEjCSV(c *gin.Context, filename string, rows []EjExport) {
	c.Header("Content-Type", "text/csv; charset=utf-8")
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=%s", filename))
	c.Status(http.StatusOK)

	_, _ = c.Writer.Write([]byte("\xEF\xBB\xBF"))
	writer := csv.NewWriter(c.Writer)
	writer.Comma = ';'

	_ = writer.Write([]string{
		"numero_ej", "date_creation", "etat", "fournisseur", "libelle",
		"liste_de_dates", "marche", "invest", "ae", "cp", "reste_a_payer",
		"ej_ht", "ej_ttc", "sf_ht", "sf_ttc", "fact_ht", "fact_ttc",
		"imputations_comptables", "Entités bud.", "Entités bud. ss montant", "operations", "ope_date_fin_paie",
		"codes_nacres", "code_analytique", "Catégorie",
	})

	for _, r := range rows {
		_ = writer.Write([]string{
			r.NumeroEj,
			r.DateCreation, r.Etat, r.Fournisseur, r.Libelle,
			strings.Join(r.ListeDeDates, " | "),
			r.Marche, r.Invest,
			strconv.FormatFloat(r.Ae, 'f', 2, 64),
			r.Cp, r.ResteAPayer, r.EjHT, r.EjTTC, r.SfHT, r.SfTTC,
			r.FactHT, r.FactTTC, r.ImputationsCompt,
			r.EntitesBud, r.EntitesBudSsMontant, r.Operations,
			r.OpeDateFinPaie, r.CodesNacres, r.CodeAnalytique, r.Categorie,
		})
	}
	writer.Flush()
}

func writeMissionCSV(c *gin.Context, filename string, rows []MissionExport) {
	c.Header("Content-Type", "text/csv; charset=utf-8")
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=%s", filename))
	c.Status(http.StatusOK)

	_, _ = c.Writer.Write([]byte("\xEF\xBB\xBF"))
	writer := csv.NewWriter(c.Writer)
	writer.Comma = ';'

	_ = writer.Write([]string{
		"exercice", "mission", "libelle", "motif", "liste_de_dates",
		"missionnaire", "montant", "date_debut", "date_fin",
		"Entités bud.", "Entités bud. ss montant", "operation", "date_fin_paie", "Catégorie",
	})

	for _, r := range rows {
		_ = writer.Write([]string{
			r.Exercice,
			r.Mission.Mission,
			r.Libelle,
			r.Motif,
			strings.Join(r.ListeDeDates, " | "),
			r.Missionnaire,
			strconv.FormatFloat(r.Montant, 'f', 2, 64),
			r.DateDebut,
			r.DateFin,
			r.EntitesBud,
			r.EntitesBudSsMontant,
			r.Operation,
			r.DateFinPaie,
			r.Categorie,
		})
	}
	writer.Flush()
}
