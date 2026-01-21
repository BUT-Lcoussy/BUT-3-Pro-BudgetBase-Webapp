package routes

import (
	"net/http"

	"workbench/budgetBase/rest/connect"

	"github.com/gin-gonic/gin"
)

func UpdateOperationCategory(c *gin.Context) {
	opID := c.Param("id")

	var body struct {
		Category string `json:"category"`
	}

	if err := c.BindJSON(&body); err != nil || body.Category == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid category"})
		return
	}

	db := connect.GetPool()
	ctx := c.Request.Context() // contexte HTTP pour toutes les requêtes

	// Récupérer l'année de l'opération
	var year string
	err := db.QueryRow(ctx, `
		SELECT year FROM budgetbase.operation WHERE id = $1
	`, opID).Scan(&year)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "operation not found"})
		return
	}

	acID := year + "/" + body.Category

	// Démarrer une transaction
	tx, err := db.Begin(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer tx.Rollback(ctx)

	// Supprimer l'ancien lien
	_, err = tx.Exec(ctx, `
		DELETE FROM budgetbase.op_analysis_category WHERE op_id = $1
	`, opID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Insérer le nouveau lien
	_, err = tx.Exec(ctx, `
		INSERT INTO budgetbase.op_analysis_category (ac_id, op_id)
		VALUES ($1, $2)
	`, acID, opID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Commit de la transaction
	if err := tx.Commit(ctx); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// 204 No Content
	c.Status(http.StatusNoContent)
}
