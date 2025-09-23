package routes

import (
	"context"
	"log"
	"net/http"
	"os"

	"workbench/budgetBase/grpcClient"
	"workbench/budgetBase/rest/connect"
	"workbench/budgetBase/rest/ressources"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

func Upload(c *gin.Context) {
	pool := connect.GetPool()

	missionBuf := ressources.GetTableFileBuffer(c, "mission")
	ejBuf := ressources.GetTableFileBuffer(c, "ej")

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

	links, err := grpcClient.RequestLinkProcess(conn, c, missionBuf, ejBuf)
	if err != nil {
		log.Println("❌ grpc request failed:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc request failed"})
		return
	}

	if len(missionBuf) > 0 {
		ressources.InsertDataInTable("mission", missionBuf)
	}
	if len(ejBuf) > 0 {
		ressources.InsertDataInTable("ej", ejBuf)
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
}
