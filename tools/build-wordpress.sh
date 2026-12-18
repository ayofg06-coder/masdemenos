#!/usr/bin/env bash
# Builds the WordPress + Elementor version of the site for masdemenos.com (see docs/guia-wordpress-elementor.md):
#   dist/wordpress/masdemenos.zip      -> extract into wp-content/uploads/ (gives uploads/masdemenos/{css,js,assets})
#   dist/wordpress/elementor/*.html    -> paste each one into the HTML widget of its page (Elementor Canvas)
# Usage: tools/build-wordpress.sh   (run from anywhere; re-run after any change to the site)
set -euo pipefail
cd "$(dirname "$0")/.."
B=/wp-content/uploads/masdemenos          # shortcut: assumes WordPress at the domain root, change if it moves to a subfolder
OUT=dist/wordpress; SRC=$OUT/masdemenos
rm -rf "$OUT"; mkdir -p "$SRC" "$OUT/elementor"
cp -r css js assets "$SRC/"; cp index.html proyectos.html sobre-mi.html tienda.html "$OUT/"

# Root-relative paths: WordPress pages live at /proyectos/ etc., where "assets/..." would no longer resolve.
for f in "$OUT"/*.html "$SRC"/js/about.js "$SRC"/js/home.js "$SRC"/js/proyectos.js "$SRC"/js/tienda.js; do
  sed -i -e "s|\"assets/|\"$B/assets/|g" -e "s|\`assets/|\`$B/assets/|g" -e "s|, assets/|, $B/assets/|g" \
         -e "s|\"css/|\"$B/css/|g" -e "s|\"js/|\"$B/js/|g" \
         -e "s|index\.html#servicios|/#servicios|g" -e "s|\"index\.html\"|\"/\"|g" \
         -e "s|proyectos\.html|/proyectos/|g" -e "s|sobre-mi\.html|/sobre-mi/|g" -e "s|tienda\.html|/tienda/|g" "$f"
done
# The theme footer (with the legal links) is hidden by Elementor Canvas, so the site footer carries them.
LEGAL='<p>©2026 masdemenos · <a href="/aviso-legal/">Aviso legal</a> · <a href="/politica-de-privacidad/">Privacidad</a> · <a href="/politica-de-cookies/">Cookies</a> · <a href="/terminos-y-condiciones/">Condiciones</a></p>'
sed -i "s|<p>©2026 masdemenos</p>|$LEGAL|" "$OUT"/*.html

# One snippet per page: head scripts + page class + stylesheets + everything inside <body>.
snippet() { # $1 source html, $2 output name, $3 extra script (page class WordPress cannot set)
  { grep -E '^\s*<script>' "$1" | sed -n '1p'
    [ -n "$3" ] && echo "  <script>$3</script>"
    grep -E '<link rel="stylesheet"' "$1"
    awk '/<\/body>/{f=0} f; /<body[ >]/{f=1}' "$1"
  } > "$OUT/elementor/$2.html"
}
snippet "$OUT/index.html" inicio "document.documentElement.classList.add('home')"
snippet "$OUT/proyectos.html" proyectos ""
snippet "$OUT/sobre-mi.html" sobre-mi "document.body.classList.add('about-page')"
snippet "$OUT/tienda.html" tienda ""
rm "$OUT"/*.html
(cd "$OUT" && zip -qr masdemenos.zip masdemenos)

# Self-check: no relative path or .html link left, and every snippet loads its styles and the shared script.
if grep -nE "[^/a-z]assets/|[\"'\`(]css/|[\"'\`]js/|[a-z-]\.html" "$OUT"/elementor/*.html "$SRC"/js/*.js | grep -v "js/projects.js:3:"; then  # line 3 is a comment
  echo "ERROR: relative paths left (above)"; exit 1; fi
for s in "$OUT"/elementor/*.html; do
  grep -q "$B/js/site.js" "$s" && grep -q "$B/css/style.css" "$s" && grep -q 'class="footer"' "$s" && grep -q "documentElement.classList.add('js'" "$s" \
    || { echo "ERROR: incomplete snippet $s"; exit 1; }
done
echo "OK -> $OUT/masdemenos.zip ($(du -h "$OUT/masdemenos.zip" | cut -f1)) and $(ls "$OUT"/elementor | tr '\n' ' ')"
