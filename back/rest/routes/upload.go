package routes

import (
	"context"
	"encoding/csv"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"unicode"

	pb "workbench/budgetBase/grpc"
	"workbench/budgetBase/rest/graph/connect"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"golang.org/x/text/unicode/norm"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"

	"bytes"
	"encoding/json"
)

func normalizeHeader(s string) string {
	// enlever les accents
	t := norm.NFD.String(s)
	var b strings.Builder
	for _, r := range t {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			b.WriteRune(unicode.ToLower(r))
		} else if unicode.IsSpace(r) {
			b.WriteRune('_')
		}
		// sinon ignore ponctuation
	}
	return b.String()
}

func Upload(r *gin.Engine) {
	r.POST("/upload", func(c *gin.Context) {
		// 1️⃣ Récupérer les fichiers envoyés
		// typeOfFile := c.Query("type")
		missionsBuf := []byte{}
		ejBuf := []byte{}

		// 1️⃣ Missions uploadé (optionnel)
		missionsFile, err := c.FormFile("missions")
		if err == nil {
			mf, _ := missionsFile.Open()
			defer mf.Close()
			var uploadedMissions bytes.Buffer
			uploadedMissions.ReadFrom(mf)
			missionsBuf = uploadedMissions.Bytes()
		}

		// 2️⃣ EJ uploadé (optionnel)
		ejFile, err := c.FormFile("ej")
		if err == nil {
			ef, _ := ejFile.Open()
			defer ef.Close()
			var uploadedEj bytes.Buffer
			uploadedEj.ReadFrom(ef)
			ejBuf = uploadedEj.Bytes()
		}

		// 3️⃣ Ajouter les données existantes en DB
		pool := connect.GetPool()

		readTableCSV := func(table string) ([]byte, error) {
			rows, err := pool.Query(context.Background(), "SELECT * FROM "+table)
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

		// Fusionner
		dbMissions, _ := readTableCSV("missions")
		dbEj, _ := readTableCSV("ej")

		if len(missionsBuf) == 0 {
			missionsBuf = dbMissions
		} else {
			missionsBuf = append(dbMissions, missionsBuf...)
		}

		if len(ejBuf) == 0 {
			ejBuf = dbEj
		} else {
			ejBuf = append(dbEj, ejBuf...)
		}

		// 3️⃣ Appel gRPC vers le microservice Python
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

		client := pb.NewLinkProcessorClient(conn)
		resp, err := client.ProcessLink(context.Background(), &pb.LinkRequest{
			MissionsFile: missionsBuf,
			EjFile:       ejBuf,
		})
		if err != nil {
			log.Println("❌ grpc call failed:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc call failed"})
			return
		}

		// 4️⃣ On récupère le JSON de `links` (num_mission ↔ num_ej)
		var links []map[string]string
		if err := json.Unmarshal(resp.ResultJson, &links); err != nil {
			log.Println("❌ cannot decode grpc response:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid grpc response"})
			return
		}

		// Insert missions
		mr := csv.NewReader(bytes.NewReader(missionsBuf))
		mr.Comma = ';'
		missionsRecords, _ := mr.ReadAll()
		if len(missionsRecords) > 1 {
			cols := make([]string, len(missionsRecords[0]))
			for i, h := range missionsRecords[0] {
				cols[i] = normalizeHeader(h)
			}

			rows := make([][]interface{}, 0, len(missionsRecords)-1)
			for _, rec := range missionsRecords[1:] {
				row := make([]interface{}, len(rec))
				for i, val := range rec {
					s := val
					// Si c'est la colonne liste_de_dates, transformer en PostgreSQL array
					if cols[i] == "liste_de_dates" {
						s = strings.Trim(s, "[]")          // enlever crochets
						s = strings.ReplaceAll(s, "'", "") // enlever quotes
						s = strings.ReplaceAll(s, " ", "") // enlever espaces
						s = "{" + s + "}"                  // format PostgreSQL array
					}
					row[i] = s
				}
				rows = append(rows, row)
			}
			_, err = pool.CopyFrom(
				context.Background(),
				pgx.Identifier{"budgetbase", "mission"},
				cols,
				pgx.CopyFromRows(rows),
			)
			if err != nil {
				log.Println("❌ insert missions:", err)
			}
		}

		// Insert ej
		er := csv.NewReader(bytes.NewReader(ejBuf))
		er.Comma = ';'
		ejRecords, _ := er.ReadAll()
		if len(ejRecords) > 1 {
			cols := make([]string, len(ejRecords[0]))
			for i, h := range ejRecords[0] {
				cols[i] = normalizeHeader(h)
			}

			rows := make([][]interface{}, 0, len(ejRecords)-1)
			for _, rec := range ejRecords[1:] {
				row := make([]interface{}, len(rec))
				for i, val := range rec {
					s := val
					// Si c'est la colonne liste_de_dates, transformer en PostgreSQL array
					if cols[i] == "liste_de_dates" {
						s = strings.Trim(s, "[]")          // enlever crochets
						s = strings.ReplaceAll(s, "'", "") // enlever quotes
						s = strings.ReplaceAll(s, " ", "") // enlever espaces
						s = "{" + s + "}"                  // format PostgreSQL array
					}
					row[i] = s
				}
				rows = append(rows, row)
			}
			_, err = pool.CopyFrom(
				context.Background(),
				pgx.Identifier{"budgetbase", "ej"},
				cols,
				pgx.CopyFromRows(rows),
			)
			if err != nil {
				log.Println("❌ insert ej:", err)
			}
		}

		// Insert links (résultat grpc)
		if len(links) > 0 {
			rows := make([][]interface{}, 0, len(links))
			for _, l := range links {
				rows = append(rows, []interface{}{l["mission_id"], l["ej_id"]})
			}
			_, err = pool.CopyFrom(
				context.Background(),
				pgx.Identifier{"budgetbase", "mission_ej"},
				[]string{"mission_id", "ej_id"},
				pgx.CopyFromRows(rows),
			)
			if err != nil {
				log.Println("❌ insert links:", err)
			}
		}

		c.JSON(http.StatusOK, gin.H{
			"status": "success",
			"links":  links,
		})
	})
}
