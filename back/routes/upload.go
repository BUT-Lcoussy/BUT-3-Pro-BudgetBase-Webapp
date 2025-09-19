package routes

import (
	"encoding/csv"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

func Upload(r *gin.Engine) {
	r.POST("/upload", func(c *gin.Context) {
		file, err := c.FormFile("file")
		if err != nil {
			log.Println("❌ Erreur récupération fichier:", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded", "details": err.Error()})
			return
		}

		f, err := file.Open()
		if err != nil {
			log.Println("❌ Erreur ouverture fichier:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot open file", "details": err.Error()})
			return
		}
		defer f.Close()

		reader := csv.NewReader(f)
		reader.Comma = ';'
		records, err := reader.ReadAll()
		if err != nil {
			log.Println("❌ Erreur lecture CSV:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot read CSV", "details": err.Error()})
			return
		}

		if len(records) < 2 {
			log.Println("⚠️ CSV vide ou sans données")
			c.JSON(http.StatusBadRequest, gin.H{"error": "CSV must have headers and at least one row"})
			return
		}

		headers := records[0]
		var data []map[string]string

		for _, row := range records[1:] {
			obj := make(map[string]string)
			for i, val := range row {
				if i < len(headers) {
					obj[headers[i]] = val
				}
			}
			data = append(data, obj)
		}

		log.Println("✅ CSV traité avec succès, lignes:", len(data))
		c.JSON(http.StatusOK, gin.H{"data": data})
	})
}
