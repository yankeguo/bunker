package bunker

import (
	"embed"
	"io/fs"
	"net/http"
	"net/http/httputil"
	"net/url"
	"path"
	"strings"

	"github.com/yankeguo/rg"
)

//go:embed ui/.output/public ui/.output/public/**/*
var STATIC embed.FS

// spaHandler serves embedded static files and falls back to the generated
// 404.html for unknown paths, instead of a plain text 404
type spaHandler struct {
	fsys       fs.FS
	fileServer http.Handler
}

func (h spaHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	name := strings.TrimPrefix(path.Clean("/"+r.URL.Path), "/")

	if name != "" {
		if info, err := fs.Stat(h.fsys, name); err == nil {
			if !info.IsDir() {
				if strings.HasPrefix(name, "_nuxt/") {
					w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
				} else if strings.HasSuffix(name, ".html") {
					w.Header().Set("Cache-Control", "no-cache")
				}
				h.fileServer.ServeHTTP(w, r)
				return
			}
			if _, err = fs.Stat(h.fsys, path.Join(name, "index.html")); err == nil {
				w.Header().Set("Cache-Control", "no-cache")
				h.fileServer.ServeHTTP(w, r)
				return
			}
		}

		if buf, err := fs.ReadFile(h.fsys, "404.html"); err == nil {
			w.Header().Set("Cache-Control", "no-cache")
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			w.Header().Set("X-Content-Type-Options", "nosniff")
			w.WriteHeader(http.StatusNotFound)
			if r.Method != http.MethodHead {
				_, _ = w.Write(buf)
			}
			return
		}

		http.NotFound(w, r)
		return
	}

	w.Header().Set("Cache-Control", "no-cache")
	h.fileServer.ServeHTTP(w, r)
}

func installStatic(mux *http.ServeMux) {
	if Debug("ui") {
		proxy := httputil.NewSingleHostReverseProxy(rg.Must(url.Parse("http://localhost:3000")))
		mux.Handle("/", proxy)
		return
	}
	f := rg.Must(fs.Sub(STATIC, path.Join("ui", ".output", "public")))
	mux.Handle("/", spaHandler{fsys: f, fileServer: http.FileServer(http.FS(f))})
}
