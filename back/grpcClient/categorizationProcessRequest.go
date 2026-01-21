package grpcClient

import (
	context "context"
	"log"
	"net/http"

	pb "workbench/budgetBase/grpc"
	"workbench/budgetBase/rest/ressources/models"

	"github.com/gin-gonic/gin"
	grpc "google.golang.org/grpc"
)

type operation struct {
	*pb.Operation
}

type OpIdsByCategory struct {
	CategoryId string
	OpIds      []string
}

func mapBudgetEntities(bes []models.OpBudgetEntity) []*pb.BudgetEntity {
	res := make([]*pb.BudgetEntity, len(bes))
	for i, be := range bes {
		res[i] = &pb.BudgetEntity{
			Id: be.BeID,
			Ae: be.Ae,
		}
	}
	return res
}

func (o *operation) mapOpLinkWithEj(element models.Operation) {
	if element.Operation == nil {
		return
	}
	ejModel, ok := (*element.Operation).(models.Ej)
	if !ok {
		return
	}

	o.Ej = append(o.Ej, &pb.Ej{
		NumeroEj:     ejModel.NumeroEj,
		DateCreation: ejModel.DateCreation,
		Etat:         ejModel.Etat,
		Fournisseur:  ejModel.Fournisseur,
		Libelle:      ejModel.Libelle,
		ListeDeDates: ejModel.ListeDeDates,
		Ae:           ejModel.Ae,
		Year:         element.Year,
		OpId:         element.ID,
		BudgetEntity: mapBudgetEntities(*element.BudgetEntities),
	})
}

func (o *operation) mapOpLinkWithMission(element models.Operation) {
	if element.Operation == nil {
		return
	}
	missionModel, ok := (*element.Operation).(models.Mission)
	if !ok {
		return
	}

	o.Mission = append(o.Mission, &pb.Mission{
		Exercice:     missionModel.Exercice,
		Libelle:      missionModel.Libelle,
		Motif:        missionModel.Motif,
		Missionnaire: missionModel.Missionnaire,
		Ae:           missionModel.Montant,
		Year:         element.Year,
		OpId:         element.ID,
		BudgetEntity: mapBudgetEntities(*element.BudgetEntities),
	})
}

func listOpToProtocModel(operations []*models.Operation) *operation {
	listToCategorize := &operation{
		Operation: &pb.Operation{},
	}

	for _, element := range operations {
		switch {
		case element.MissionID != nil && element.ID == *element.MissionID:
			listToCategorize.mapOpLinkWithMission(*element)
		case element.EjID != nil && element.ID == *element.EjID:
			listToCategorize.mapOpLinkWithEj(*element)
		default:
			log.Panicf("Can't find linking element for operation %s", element.ID)
		}
	}
	return listToCategorize
}

func protocAnalyseToDb(pbAnalysis *pb.Analysis) (*models.Analysis, []OpIdsByCategory) {
	if pbAnalysis == nil {
		return nil, nil
	}

	dbAnalysis := &models.Analysis{
		Year:       pbAnalysis.Year,
		Categories: &[]models.AnalysisCategory{},
	}

	opIds := []OpIdsByCategory{}

	for _, c := range pbAnalysis.Category {
		if c == nil {
			continue
		}
		// operationNb := int64(0)
		// totalAE := float64(0)

		// if n, err := strconv.ParseInt(c.OperationNb, 10, 64); err == nil {
		// 	operationNb = n
		// }
		// if ae, err := strconv.ParseFloat(c.TotalAe, 64); err == nil {
		// 	totalAE = ae
		// }
		category := models.AnalysisCategory{
			ID:          c.Id,
			Year:        pbAnalysis.Year,
			Category:    c.Category,
			OperationNb: c.OperationNb,
			TotalAE:     c.TotalAe,
		}

		*dbAnalysis.Categories = append(*dbAnalysis.Categories, category)

		opIds = append(opIds, OpIdsByCategory{
			CategoryId: c.Id,
			OpIds:      c.OperationIds,
		})
	}
	return dbAnalysis, opIds
}

func RequestCategorizationProcess(conn *grpc.ClientConn, c *gin.Context, operations []*models.Operation) (*models.Analysis, []OpIdsByCategory, error) {
	client := pb.NewCategorizationProcessClient(conn)

	resp, err := client.ProcessCategorization(context.Background(), &pb.CategorizationRequest{
		Operation: listOpToProtocModel(operations).Operation,
	})
	if err != nil {
		log.Println("grpc call failed:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "grpc call failed"})
		return nil, nil, err
	}

	anAnalysis, ids := protocAnalyseToDb(resp.Analysis)
	return anAnalysis, ids, nil
}
