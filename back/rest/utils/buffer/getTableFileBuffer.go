package buffer

import (
	"bytes"

	"github.com/gin-gonic/gin"
)

func ReadUploadedCSV(ctx *gin.Context, filename string) ([]byte, error) {
	form, err := ctx.MultipartForm()
	if err != nil {
		return nil, nil
	}

	files := form.File[filename]
	if len(files) == 0 {
		return nil, nil
	}

	var combined bytes.Buffer
	firstFile := true

	for _, fileHeader := range files {
		f, err := fileHeader.Open()
		if err != nil {
			return nil, err
		}
		defer f.Close()

		var buf bytes.Buffer
		buf.ReadFrom(f)

		data := buf.Bytes()
		data = bytes.TrimPrefix(data, []byte{0xEF, 0xBB, 0xBF})

		if firstFile {
			combined.Write(data)
			firstFile = false
		} else {
			newline := bytes.IndexByte(data, '\n')
			if newline != -1 && newline+1 < len(data) {
				combined.Write(data[newline+1:])
			}
		}
	}

	return combined.Bytes(), nil
}
