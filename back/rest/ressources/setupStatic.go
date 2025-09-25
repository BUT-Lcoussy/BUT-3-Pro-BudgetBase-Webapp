package ressources

import (
	"crypto/md5"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/gin-contrib/static"
	"github.com/gin-gonic/gin"
)

func StaticServeHandler() gin.HandlerFunc {
	data := []byte(time.Now().String())
	etag := fmt.Sprintf("W/%x", md5.Sum(data))

	return func(c *gin.Context) {
		c.Header("Cache-Control", "no-cache")
		c.Header("ETag", etag)

		if match := c.GetHeader("If-None-Match"); match != "" {
			if strings.Contains(match, etag) {
				c.Status(http.StatusNotModified)
				return
			}
		}

		c.File("./static/index.html")
	}
}

func SetupStatic(r *gin.Engine) {
	r.Use(static.Serve("/", static.LocalFile("static", false)))
	r.NoRoute(StaticServeHandler())
}
