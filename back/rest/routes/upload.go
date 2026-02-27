package routes

import (
	"context"
	"log"
	"net/http"
	"os"
	"workbench/budgetBase/grpcClient"
	"workbench/budgetBase/rest/utils/buffer"

	"github.com/gin-gonic/gin"
	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
)

func Upload(c *gin.Context) {
	missionBuf, err := buffer.ReadUploadedCSV(c, "mission")
	if err != nil {
		log.Println("❌ upload error:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "read missions uploaded failed"})
		return
	}
	ejBuf, err := buffer.ReadUploadedCSV(c, "ej")
	if err != nil {
		log.Println("❌ upload error:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "read ejs uploaded failed"})
		return
	}

	processedData, err := buffer.ExtractAndProcessedData(missionBuf, ejBuf)
	if err != nil {
		log.Println("❌ upload error:", err)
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

	buffer.EnsureEnumValues(context.Background(), *processedData.AllCrbs, *processedData.AllSos, *processedData.AllSubSos)

	if processedData.MissionBuf != nil {
		buffer.InsertDataInTable("mission", *processedData.MissionBuf)
	}
	if processedData.EjBuf != nil {
		buffer.InsertDataInTable("ej", *processedData.EjBuf)
	}
	if processedData.BudgetEntityBuf != nil {
		buffer.InsertDataInTable("budget_entity", *processedData.BudgetEntityBuf)
	}

	if processedData.Links != nil {
		if len(processedData.Links.MissionEjLinks) > 0 {
			rows := make([][]interface{}, 0, len(processedData.Links.MissionEjLinks))
			for _, l := range processedData.Links.MissionEjLinks {
				rows = append(rows, []interface{}{l.MissionID, l.EjID})
			}

			if err = buffer.InsertRowsByTransaction(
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
			if err = buffer.InsertRowsByTransaction(
				"op_budget_entity",
				[]string{"be_id", "op_id", "ae"},
				rows,
			); err != nil {
				log.Println("insert into op_budget_entity failed:", err)
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"links": processedData.Links,
	})
}
