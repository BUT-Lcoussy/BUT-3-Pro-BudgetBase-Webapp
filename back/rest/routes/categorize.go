package routes

import (
	"encoding/base64"
	"log"
	"net/http"
	"os"

	"workbench/budgetBase/grpcClient"
	"workbench/budgetBase/rest/ressources"

	"github.com/gin-gonic/gin"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

func Categorize(c *gin.Context) {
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

	missionBufWithCategories, ejBufWithCategories, err := grpcClient.RequestCategorizationProcess(conn, c, missionBuf, ejBuf)

	if err != nil {
		log.Println("❌ cannot request grpc:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc request failed"})
		return
	}

	missionB64 := base64.StdEncoding.EncodeToString(missionBufWithCategories)
	ejB64 := base64.StdEncoding.EncodeToString(ejBufWithCategories)

	c.JSON(http.StatusOK, gin.H{
		"mission_file_with_category": missionB64,
		"ej_file_with_category":      ejB64,
	})
}
