#!/usr/bin/env bash
# Publish a Quarto (revealjs) talk on the website as a single self-contained page.
#
# Usage: scripts/publish_quarto_talk.sh <talk.qmd | talk.html> <slug>
#
# A .qmd is rendered with embed-resources so figures, CSS and reveal.js are inlined
# into one HTML file. The result is copied to files/talks_html/<slug>.html — put
# <slug>.html in the html_url column of db/talks.tsv or db/outreach.tsv.
set -euo pipefail

if [ "$#" -ne 2 ]; then
    echo "Usage: $0 <talk.qmd | talk.html> <slug>"
    exit 1
fi

SRC="$1"
SLUG="$2"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/files/talks_html"

case "$SRC" in
    *.qmd)
        quarto render "$SRC" -M embed-resources:true
        HTML="${SRC%.qmd}.html"
        ;;
    *.html)
        HTML="$SRC"
        # A non-embedded render keeps its libraries and figures outside the HTML file
        if [ -d "${HTML%.html}_files" ]; then
            echo "Error: ${HTML%.html}_files/ exists, so $HTML is not self-contained."
            echo "Render with 'embed-resources: true' or pass the .qmd instead."
            exit 1
        fi
        ;;
    *)
        echo "Error: expected a .qmd or .html file, got $SRC"
        exit 1
        ;;
esac

mkdir -p "$DEST"
cp "$HTML" "$DEST/$SLUG.html"

echo "Published $(du -h "$DEST/$SLUG.html" | cut -f1) to files/talks_html/$SLUG.html"
echo "html_url: $SLUG.html"
