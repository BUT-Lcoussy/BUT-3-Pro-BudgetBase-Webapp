package grpcClient

import (
	context "context"
	"log"
	"net/http"

	pb "workbench/budgetBase/grpc"

	"github.com/gin-gonic/gin"
	grpc "google.golang.org/grpc"
)

func RequestCategorizationProcess(conn *grpc.ClientConn, c *gin.Context, missionBuf []byte, ejBuf []byte) ([]byte, []byte, error) {
	client := pb.NewCategorizationProcessClient(conn)
	resp, err := client.ProcessCategorization(context.Background(), &pb.CategorizationRequest{
		MissionFile: missionBuf,
		EjFile:      ejBuf,
	})
	if err != nil {
		log.Println("❌ grpc call failed:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc call failed"})
		return nil, nil, err
	}

	return resp.MissionFileWithCategory, resp.EjFileWithCategory, nil
}
