package grpcClient

import (
	context "context"
	"encoding/json"
	"log"
	"net/http"

	pb "workbench/budgetBase/grpc"

	"github.com/gin-gonic/gin"
	grpc "google.golang.org/grpc"
)

func RequestLinkProcess(conn *grpc.ClientConn, c *gin.Context, missionBuf []byte, ejBuf []byte) ([]map[string]string, error) {
	client := pb.NewLinkProcessorClient(conn)
	resp, err := client.ProcessLink(context.Background(), &pb.LinkRequest{
		MissionFile: missionBuf,
		EjFile:      ejBuf,
	})
	if err != nil {
		log.Println("❌ grpc call failed:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc call failed"})
		return nil, err
	}

	var links []map[string]string
	if err := json.Unmarshal(resp.ResultJson, &links); err != nil {
		log.Println("❌ cannot decode grpc response:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid grpc response"})
		return nil, err
	}

	return links, nil
}
