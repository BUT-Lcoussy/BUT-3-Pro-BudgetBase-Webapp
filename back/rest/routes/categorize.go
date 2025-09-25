package routes

import (
	"encoding/base64"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"workbench/budgetBase/grpcClient"
	"workbench/budgetBase/rest/ressources"

	"github.com/gin-gonic/gin"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

// parseDate convertit une string "DD/MM/YYYY" en time.Time
func parseDate(s string) (time.Time, error) {
	return time.Parse("02/01/2006", s)
}

// filterEjByDate filtre le CSV selon startDate et endDate
func filterEjByDate(csv string, startDate, endDate string) (string, error) {
	lines := strings.Split(csv, "\n")
	if len(lines) == 0 {
		return csv, nil
	}

	headers := strings.Split(lines[0], ";")

	// --- Détecter la colonne liste_de_dates ---
	dateCol := -1
	for i, col := range headers {
		clean := strings.TrimSpace(col)
		clean = strings.Trim(clean, `"'`)
		clean = strings.TrimPrefix(clean, "\uFEFF") // retirer BOM
		if strings.Contains(strings.ToLower(clean), "liste_de_dates") {
			dateCol = i
			break
		}
	}
	if dateCol == -1 {
		log.Println("⚠️ colonne 'liste_de_dates' non trouvée, pas de filtrage appliqué")
		return csv, nil
	}

	log.Printf("📋 headers: %v\n", headers)
	log.Printf("🔢 index liste_de_dates = %d\n", dateCol)

	// Parse des dates limites
	var start, end time.Time
	var err error
	if startDate != "" {
		start, err = parseDate(startDate)
		if err != nil {
			log.Printf("⚠️ impossible de parser startDate: %q\n", startDate)
			startDate = ""
		}
	}
	if endDate != "" {
		end, err = parseDate(endDate)
		if err != nil {
			log.Printf("⚠️ impossible de parser endDate: %q\n", endDate)
			endDate = ""
		}
	}

	var filtered []string
	filtered = append(filtered, lines[0]) // headers

	for _, line := range lines[1:] {
		if line == "" {
			continue
		}
		cols := strings.Split(line, ";")
		if dateCol >= len(cols) {
			filtered = append(filtered, line)
			continue
		}

		raw := strings.TrimSpace(cols[dateCol])
		raw = strings.Trim(raw, "{}")
		if raw == "" {
			// pas de date -> garder
			filtered = append(filtered, line)
			continue
		}

		dates := strings.Split(raw, ",")
		include := false
		for _, d := range dates {
			d = strings.TrimSpace(d)
			t, err := parseDate(d)
			if err != nil {
				log.Printf("⚠️ impossible de parser date: %q\n", d)
				continue
			}
			if (startDate == "" || !t.Before(start)) && (endDate == "" || !t.After(end)) {
				include = true
				break
			}
		}

		if include {
			filtered = append(filtered, line)
		}
	}

	log.Printf("🧮 total lignes: %d, lignes conservées après filtrage: %d\n", len(lines)-1, len(filtered)-1)
	return strings.Join(filtered, "\n"), nil
}

// Categorize gère l'analyse et le filtrage
func Categorize(c *gin.Context) {
	startDate := c.Query("startDate")
	endDate := c.Query("endDate")

	log.Printf("🔎 Categorize called with start=%s end=%s\n", startDate, endDate)

	missionBuf, err := ressources.ReadTableCSV("mission")
	if err != nil {
		log.Println("❌ cannot read mission table:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "cannot read mission table"})
		return
	}

	ejBuf, err := ressources.ReadTableCSV("ej")
	if err != nil {
		log.Println("❌ cannot read ej table:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "cannot read ej table"})
		return
	}

	// conversion []byte -> string pour filtrage
	filteredStr, err := filterEjByDate(string(ejBuf), startDate, endDate)
	if err != nil {
		log.Println("❌ erreur filtrage ej:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "erreur filtrage ej", "details": err.Error()})
		return
	}

	// conversion string -> []byte pour gRPC
	ejBuf = []byte(filteredStr)

	link_domain_port := os.Getenv("LINKER_DOMAIN_PORT")
	if link_domain_port == "" {
		log.Fatal("LINKER_DOMAIN_PORT not set")
	}

	conn, err := grpc.NewClient(link_domain_port, grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		log.Println("❌ cannot connect to grpc:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc connection failed"})
		return
	}
	defer conn.Close()

	categoriesWithSum, err := grpcClient.RequestCategorizationProcess(conn, c, missionBuf, ejBuf)
	if err != nil {
		log.Println("❌ cannot request grpc:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc request failed"})
		return
	}

	categoriesB64 := base64.StdEncoding.EncodeToString(categoriesWithSum)

	c.JSON(http.StatusOK, gin.H{
		"categories_with_sum": categoriesB64,
	})
}
