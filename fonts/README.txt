Optional Local Preeti TrueType Font Directory
=============================================

Typesala works 100% out of the box on Fedora Linux using its built-in
deterministic Preeti-to-Devanagari Unicode preview engine (rendered cleanly
with Noto Sans Devanagari).

If you want to render raw legacy Preeti glyphs directly in Preeti mode:
1. Copy your local `PREETI.TTF` (or `Preeti.ttf`) font file into this `fonts/` directory:
     fonts/PREETI.TTF
2. Reload Typesala — CSS `@font-face` will detect it automatically.
   Alternatively, open Settings -> "Load Local PREETI.TTF File" to select
   a TTF file from anywhere on your disk and save it offline in `localStorage`.
