#!/bin/sh
# Builds the resume (Jake's Resume template) with Tectonic and publishes the PDF to the site and ~/Downloads.
set -eu
cd "$(dirname "$0")"
mkdir -p build
tectonic --outdir build resume.tex
cp build/resume.pdf ../../public/resume.pdf
cp build/resume.pdf "$HOME/Downloads/Henrique_Rodrigues_Resume.pdf"
echo "public/resume.pdf and ~/Downloads/Henrique_Rodrigues_Resume.pdf updated"
