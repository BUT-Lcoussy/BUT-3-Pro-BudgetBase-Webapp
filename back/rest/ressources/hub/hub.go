package hub

import (
	"fmt"
	"workbench/budgetBase/rest/ressources/crud/_extend/analysis"
	budgetentity "workbench/budgetBase/rest/ressources/crud/_extend/budgetEntity"
	"workbench/budgetBase/rest/ressources/crud/_extend/operation"
	"workbench/budgetBase/rest/ressources/crud/_extend/user"

	"github.com/gin-gonic/gin"
)

type HubService interface {
	GetStructName() string
}

type Hub struct {
	Operations     *operation.OperationExtend
	BudgetEntities *budgetentity.BudgetEntityExtend
	Analysis       *analysis.AnalysisExtend
	Users          *user.UserExtend
}

func NewCrudHub() *Hub {
	hub := &Hub{
		Operations:     operation.NewOperationExtend(),
		BudgetEntities: budgetentity.NewBudgetEntityExtend(),
		Analysis:       analysis.NewAnalysisExtend(),
		Users:          user.NewUserExtend(),
	}

	hub.Operations.Target.SetCrud(hub.Operations.Extend)
	hub.BudgetEntities.Target.SetCrud(hub.BudgetEntities.Extend)
	hub.Analysis.Target.SetCrud(hub.Analysis.Extend)
	hub.Users.Target.SetCrud(hub.Users.Extend)

	return hub
}

func (h *Hub) Services() []HubService {
	return []HubService{
		h.Operations,
		h.BudgetEntities,
		h.Analysis,
		h.Users,
	}
}

func GetContextHub[T any](c *gin.Context, key string) *T {
	v, ok := c.Get(key)
	if !ok {
		c.AbortWithError(500, fmt.Errorf("Hub context getter failed"))
		panic("key not found in context")
	}
	return v.(*T)
}

func ContextHubMiddleware(service HubService) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Set(service.GetStructName(), service)
		c.Next()
	}
}
