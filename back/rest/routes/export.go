package routes

import (
	"workbench/budgetBase/rest/ressources"

	"github.com/gin-gonic/gin"
)

func ExportMissions(c *gin.Context) {
	ressources.ExportMissionsCSV(c.Writer, c.Request)
}

func ExportEj(c *gin.Context) {
	ressources.ExportEjCSV(c.Writer, c.Request)
}
