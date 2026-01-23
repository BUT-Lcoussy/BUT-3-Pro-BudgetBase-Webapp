package buffer

import (
	"bytes"
	"fmt"

	"github.com/gin-gonic/gin"
)

func ReadUploadedCSV(ctx *gin.Context, filename string) ([]byte, error) {
	file, err := ctx.FormFile(filename)
	fmt.Println(file)
	fmt.Println(filename)
	if err != nil {
		return nil, nil
	}

	f, err := file.Open()
	if err != nil {
		return nil, err
	}
	defer f.Close()

	var buf bytes.Buffer
	buf.ReadFrom(f)

	data := buf.Bytes()

	data = bytes.TrimPrefix(data, []byte{0xEF, 0xBB, 0xBF})

	return data, nil
}
