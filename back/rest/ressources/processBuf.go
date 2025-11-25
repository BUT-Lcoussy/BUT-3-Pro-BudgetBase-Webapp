package ressources

import (
	"bytes"
	"context"
	"encoding/csv"
	"fmt"
	"log"
	"strings"
	"workbench/budgetBase/grpcClient"
	"workbench/budgetBase/rest/connect"
)

type ProcessedData struct {
	MissionBuf      *[]byte
	EjBuf           *[]byte
	BudgetEntityBuf *[]byte
	AllCrbs         *[]string
	AllSos          *[]string
	AllSubSos       *[]string
	Links           *grpcClient.ProcessedLinks
}

type budgetEntity struct {
	Crb   string
	So    string
	SubSo string
}

func removeDuplicate[T comparable](sliceList []T) *[]T {
	allKeys := make(map[T]bool)
	list := []T{}
	for _, item := range sliceList {
		if _, value := allKeys[item]; !value {
			allKeys[item] = true
			list = append(list, item)
		}
	}
	return &list
}

func ExtractAndProcessedData(missionBuf, ejBuf []byte) (*ProcessedData, error) {
	entityMap := make(map[string]budgetEntity)
	processedStruct := &ProcessedData{}
	var err error

	err = processedStruct.processMission(missionBuf, entityMap)
	if err != nil {
		return nil, fmt.Errorf("erreur processMission: %w", err)
	}

	err = processedStruct.processEj(ejBuf, entityMap)
	if err != nil {
		return nil, fmt.Errorf("erreur processEj: %w", err)
	}

	processedStruct.processBudgetEntity(entityMap)

	return processedStruct, nil
}

func (p *ProcessedData) processBudgetEntity(entityMap map[string]budgetEntity) {
	budgetEntityBuf := &bytes.Buffer{}
	w := csv.NewWriter(budgetEntityBuf)
	w.Comma = ';'
	w.Write([]string{"id", "crb", "so", "sub_so"})

	allCrbs := []string{}
	allSos := []string{}
	allSubSos := []string{}

	for id, be := range entityMap {
		w.Write([]string{id, be.Crb, be.So, be.SubSo})
		allCrbs = append(allCrbs, be.Crb)
		allSos = append(allSos, be.So)
		allSubSos = append(allSubSos, be.SubSo)
	}
	w.Flush()

	beBuf := budgetEntityBuf.Bytes()
	p.BudgetEntityBuf = &beBuf
	p.AllCrbs = removeDuplicate(allCrbs)
	p.AllSos = removeDuplicate(allSos)
	p.AllSubSos = removeDuplicate(allSubSos)
}

func (p *ProcessedData) processMission(buf []byte, entityMap map[string]budgetEntity) error {
	if len(buf) == 0 {
		return fmt.Errorf("erreur buf len")
	}

	r := csv.NewReader(bytes.NewReader(buf))
	r.Comma = ';'
	records, err := r.ReadAll()
	if err != nil {
		return err
	}
	if len(records) < 2 {
		p.MissionBuf = &buf
		return nil
	}

	headers := records[0]

	idxCrb, idxSo, idxSub := -1, -1, -1
	keepIndexes := []int{}
	newHeaders := []string{}

	for i, h := range headers {
		norm := NormalizeHeader(h)
		switch norm {
		case "crb":
			idxCrb = i
		case "so":
			idxSo = i
		case "sous_so":
			idxSub = i
		default:
			keepIndexes = append(keepIndexes, i)
			newHeaders = append(newHeaders, h)
		}
	}

	var outBuf bytes.Buffer
	w := csv.NewWriter(&outBuf)
	w.Comma = ';'
	w.Write(newHeaders)

	for _, rec := range records[1:] {
		if idxCrb != -1 && idxSo != -1 && idxSub != -1 && idxCrb < len(rec) && idxSo < len(rec) && idxSub < len(rec) {
			crb, so, sub := rec[idxCrb], rec[idxSo], rec[idxSub]
			if crb != "" {
				id := fmt.Sprintf("%s/%s/%s", crb, so, sub)
				if _, exists := entityMap[id]; !exists {
					entityMap[id] = budgetEntity{Crb: crb, So: so, SubSo: sub}
				}
			}
		}

		row := make([]string, len(keepIndexes))
		for i, originalIdx := range keepIndexes {
			if originalIdx < len(rec) {
				row[i] = rec[originalIdx]
			}
		}
		w.Write(row)
	}
	w.Flush()
	outBytes := outBuf.Bytes()
	p.MissionBuf = &outBytes
	return nil
}

// processEj lit le CSV, cherche la colonne "entites_bud" (ou similaire) qui contient potentiellement plusieurs entités
func (p *ProcessedData) processEj(buf []byte, entityMap map[string]budgetEntity) error {
	if len(buf) == 0 {
		return nil
	}

	r := csv.NewReader(bytes.NewReader(buf))
	r.Comma = ';'
	records, err := r.ReadAll()
	if err != nil {
		return err
	}
	if len(records) < 2 {
		p.EjBuf = &buf
		return nil
	}

	headers := records[0]

	idxEntity := -1
	keepIndexes := []int{}
	newHeaders := []string{}

	for i, h := range headers {
		norm := NormalizeHeader(h)
		switch norm {
		case "entites_bud":
			idxEntity = i
		case "entites_bud_ss_montant":
			continue
		default:
			keepIndexes = append(keepIndexes, i)
			newHeaders = append(newHeaders, h)
		}
	}

	var outBuf bytes.Buffer
	w := csv.NewWriter(&outBuf)
	w.Comma = ';'
	w.Write(newHeaders)

	for _, rec := range records[1:] {
		if idxEntity < len(rec) {
			raw := rec[idxEntity]
			parts := strings.Split(raw, ",")
			for _, p := range parts {
				if strings.Contains(p, "(") {
					p = strings.Split(p, "(")[0]
				}
				p = strings.TrimSpace(p)
				elements := strings.Split(p, "/")
				if len(elements) >= 3 {
					crb := strings.TrimSpace(elements[0])
					so := strings.TrimSpace(elements[1])
					sub := strings.TrimSpace(strings.Join(elements[2:], "/"))
					id := fmt.Sprintf("%s/%s/%s", crb, so, sub)
					if _, exists := entityMap[id]; !exists {
						entityMap[id] = budgetEntity{Crb: crb, So: so, SubSo: sub}
					}
				}
			}
		}
		row := make([]string, len(keepIndexes))
		for i, originalIdx := range keepIndexes {
			if originalIdx < len(rec) {
				row[i] = rec[originalIdx]
			}
		}
		w.Write(row)
	}
	w.Flush()
	outBytes := outBuf.Bytes()
	p.EjBuf = &outBytes
	return nil
}

func EnsureEnumValues(ctx context.Context, crbs, sos, subSos []string) error {
	pool := connect.GetPool()
	cleanAndExec := func(typeName string, values []string) error {
		seen := make(map[string]struct{})
		for _, val := range values {
			if val == "" {
				continue
			}
			if _, exists := seen[val]; !exists {
				query := fmt.Sprintf("ALTER TYPE budgetbase.%s ADD VALUE IF NOT EXISTS '%s'", typeName, strings.ReplaceAll(val, "'", "''"))
				if _, err := pool.Exec(ctx, query); err != nil {
					log.Printf("Échec ALTER TYPE pour %s : %v", val, err)
				}
				seen[val] = struct{}{}
			}
		}
		return nil
	}

	if err := cleanAndExec("be_crb", crbs); err != nil {
		return err
	}
	if err := cleanAndExec("be_so", sos); err != nil {
		return err
	}
	if err := cleanAndExec("be_sub_so", subSos); err != nil {
		return err
	}

	return nil
}
