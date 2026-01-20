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

type MissionEjLink struct {
	MissionID string `json:"mission_id"`
	EjID      string `json:"ej_id"`
}

type BudgetEntityLink struct {
	BeID      string  `json:"be_id"`
	EjID      string  `json:"ej_id,omitempty"`
	MissionID string  `json:"mission_id,omitempty"`
	OpID      string  `json:"op_id,omitempty"`
	Ae        float64 `json:"ae,omitempty"`
}

type ProcessedLinks struct {
	MissionEjLinks    []MissionEjLink
	BudgetEntityLinks []BudgetEntityLink
}

func RequestLinkProcess(conn *grpc.ClientConn, c *gin.Context, missionBuf []byte, ejBuf []byte) (*ProcessedLinks, error) {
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

	var links ProcessedLinks

	if err := json.Unmarshal(resp.GetMissionEjLinksJson(), &links.MissionEjLinks); err != nil {
		log.Println("❌ cannot decode MissionEjLinksJson:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid grpc response (MissionEjLinksJson)"})
		return nil, err
	}

	if err := json.Unmarshal(resp.GetBeLinksJson(), &links.BudgetEntityLinks); err != nil {
		log.Println("❌ cannot decode BeLinksJson:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid grpc response (BeLinksJson)"})
		return nil, err
	}

	return &links, nil
}
