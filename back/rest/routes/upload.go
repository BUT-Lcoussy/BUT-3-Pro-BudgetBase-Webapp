package routes

import (
	"context"
	"log"
	"net/http"
	"os"
	"workbench/budgetBase/grpcClient"
	"workbench/budgetBase/rest/ressources"

	"github.com/gin-gonic/gin"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

func Upload(c *gin.Context) {
	missionBuf, err := ressources.ReadUploadedCSV(c, "mission")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "read missions uploaded failed"})
		return
	}
	ejBuf, err := ressources.ReadUploadedCSV(c, "ej")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "read ejs uploaded failed"})
		return
	}

	processedData, err := ressources.ExtractAndProcessedData(missionBuf, ejBuf)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "extract and data processing failed"})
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

	processedData.Links, err = grpcClient.RequestLinkProcess(conn, c, missionBuf, ejBuf)
	if err != nil {
		log.Println("❌ grpc request failed:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc request failed"})
		return
	}

	ressources.EnsureEnumValues(context.Background(), *processedData.AllCrbs, *processedData.AllSos, *processedData.AllSubSos)

	if processedData.MissionBuf != nil {
		ressources.InsertDataInTable("mission", *processedData.MissionBuf)
	}
	if processedData.EjBuf != nil {
		ressources.InsertDataInTable("ej", *processedData.EjBuf)
	}
	if processedData.BudgetEntityBuf != nil {
		ressources.InsertDataInTable("budget_entity", *processedData.BudgetEntityBuf)
	}

	if processedData.Links != nil {
		if len(processedData.Links.MissionEjLinks) > 0 {
			rows := make([][]interface{}, 0, len(processedData.Links.MissionEjLinks))
			for _, l := range processedData.Links.MissionEjLinks {
				rows = append(rows, []interface{}{l.MissionID, l.EjID})
			}

			if err = ressources.InsertRowsByTransaction(
				"mission_ej",
				[]string{"mission_id", "ej_id"},
				rows,
			); err != nil {
				log.Println("insert into mission_ej failed:", err)
			}
		}

		if len(processedData.Links.BudgetEntityLinks) > 0 {
			rows := make([][]interface{}, 0, len(processedData.Links.BudgetEntityLinks))
			for _, l := range processedData.Links.BudgetEntityLinks {
				var opID interface{}
				if l.MissionID != "" {
					opID = l.MissionID
				} else if l.EjID != "" {
					opID = l.EjID
				} else {
					continue
				}
				rows = append(rows, []interface{}{l.BeID, opID, l.Ae})
			}
			if err = ressources.InsertRowsByTransaction(
				"op_budget_entity",
				[]string{"be_id", "op_id", "ae"},
				rows,
			); err != nil {
				log.Println("insert into mission_ej failed:", err)
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"links": processedData.Links,
	})
}
