# Bundled fonts and symbols

Fonts are served locally. Original upstream binaries and license texts are retained.
See sources.json for pinned upstream URLs and SHA-256 checksums.

- HammersmithOne-Regular.ttf: hammersmithone-OFL.txt
- Inter.ttf: inter-OFL.txt
- Montserrat.ttf: montserrat-OFL.txt
- Alegreya.ttf: alegreya-OFL.txt
- Alegreya-Italic.ttf: alegreya-OFL.txt
- Caveat.ttf: caveat-OFL.txt
- CormorantGaramond.ttf: cormorantgaramond-OFL.txt
- MaterialSymbolsOutlined.woff2: MaterialSymbols-LICENSE.txt

Inter-latin, Alegreya-latin and Alegreya-Italic-latin (.woff2) are cut from the .ttf files above with
`fonttools subset --layout-features='*'` and the unicode-range in fonts.css, then packed as woff2. Same licenses.
