package main

import (
	"bytes"
	_ "embed"
	"encoding/json"
	"html/template"
	"io"
	"log"
	"net/http"
	"strings"
	texttemplate "text/template"
)

// Contenu du site en HTML simple et en Markdown, pour les robots qui
// n'exécutent pas JavaScript (aiguillage par nginx.conf). Rendu depuis la base :
// il dit toujours la même chose que le site.

//go:embed en.json
var enJSON []byte

//go:embed seo.json
var seoJSON []byte

//go:embed page.html
var pageHTML string

//go:embed llms.txt
var llmsText string

type seoEntry struct {
	URL            string         `json:"url"`
	Locale         string         `json:"locale"`
	Title          string         `json:"title"`
	Description    string         `json:"description"`
	StructuredData map[string]any `json:"structuredData"`
}

type executor interface {
	Execute(w io.Writer, data any) error
}

type robotPage struct {
	PortfolioData
	Lang string
	SEO  seoEntry
}

var (
	enTexts = mustJSON[map[string]string](enJSON)
	seo     = mustJSON[map[string]seoEntry](seoJSON)

	pages = map[string]*template.Template{
		"fr": template.Must(template.New("page").Funcs(template.FuncMap{"t": translator("fr"), "abs": absoluteURL}).Parse(pageHTML)),
		"en": template.Must(template.New("page").Funcs(template.FuncMap{"t": translator("en"), "abs": absoluteURL}).Parse(pageHTML)),
	}
	llms = texttemplate.Must(texttemplate.New("llms").Funcs(texttemplate.FuncMap{"en": translator("en")}).Parse(llmsText))
)

func mustJSON[T any](raw []byte) (v T) {
	if err := json.Unmarshal(raw, &v); err != nil {
		panic(err)
	}
	return v
}

func translator(lang string) func(string) string {
	return func(fr string) string {
		if en, ok := enTexts[strings.TrimSpace(fr)]; ok && lang == "en" {
			return en
		}
		return fr
	}
}

// absoluteURL complète les liens internes (« /docs/… »).
func absoluteURL(link string) string {
	if strings.HasPrefix(link, "/") {
		return strings.TrimSuffix(seo["fr"].URL, "/") + link
	}
	return link
}

func pageHandler(w http.ResponseWriter, r *http.Request) {
	lang := "fr"
	if strings.HasSuffix(r.URL.Path, "/en") {
		lang = "en"
	}
	render(w, "text/html; charset=utf-8", pages[lang], lang)
}

func llmsHandler(w http.ResponseWriter, _ *http.Request) {
	render(w, "text/plain; charset=utf-8", llms, "en")
}

func render(w http.ResponseWriter, contentType string, tpl executor, lang string) {
	data, err := fetchPortfolioData()
	var buf bytes.Buffer
	if err == nil {
		err = tpl.Execute(&buf, robotPage{PortfolioData: *data, Lang: lang, SEO: seo[lang]})
	}
	if err != nil {
		log.Printf("Error rendering robot page: %v", err)
		http.Error(w, "Server error", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Vary", "User-Agent")
	w.Write(buf.Bytes())
}
