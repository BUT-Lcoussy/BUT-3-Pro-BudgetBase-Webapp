package routes

import (
	"context"
	"log"
	"net/http"
	"regexp"
	"sort"

	"workbench/budgetBase/rest/connect"

	"github.com/gin-gonic/gin"
)

// GetDates récupère toutes les dates distinctes de la colonne liste_de_dates (type text[])
func GetDates(c *gin.Context) {
	pool := connect.GetPool()

	rows, err := pool.Query(context.Background(), "SELECT liste_de_dates FROM budgetbase.ej")
	if err != nil {
		// log + retour front avec le détail exact
		log.Printf("❌ Erreur Query: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur SQL", "details": err.Error()})
		return
	}
	defer rows.Close()

	dateSet := make(map[string]struct{})
	re := regexp.MustCompile(`\\d{2}/\\d{2}/\\d{4}`)

	for rows.Next() {
		var liste []string // <-- type text[] = []string
		if err := rows.Scan(&liste); err != nil {
			log.Printf("❌ Erreur Scan: %v\n", err)
			// on renvoie directement l’erreur côté frontend pour debug
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur Scan", "details": err.Error()})
			return
		}

		for _, l := range liste {
			matches := re.FindAllString(l, -1)
			for _, d := range matches {
				dateSet[d] = struct{}{}
			}
		}
	}

	if err := rows.Err(); err != nil {
		log.Printf("❌ Erreur iteration: %v\n", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur iteration", "details": err.Error()})
		return
	}

	dates := make([]string, 0, len(dateSet))
	for d := range dateSet {
		dates = append(dates, d)
	}
	sort.Strings(dates)

	c.JSON(http.StatusOK, gin.H{
		"dates": dates,
	})
	//par pitié
}
