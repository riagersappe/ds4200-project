# Medicaid prescription trends — DS4200

Open this folder with VS Code Live Server (or run `python3 -m http.server 8000` in the folder and visit http://localhost:8000), or publish it with GitHub Pages (Settings > Pages > Deploy from a branch > main / root). The D3 heatmap loads `official.csv` directly, so opening `index.html` as a local file may block the CSV request. CDN libraries, geographic boundaries and Tableau require internet access.

- `index.html`: website narrative and chart containers
- `style.css`: layout and colors
- `script.js`: Altair and Tableau chart embedding
- `heatmap.js`: D3 heatmap (visualization 5), reads and aggregates `official.csv`
- `charts/`: six Altair specs extracted from saved notebook outputs, Tableau embed
- `source/`: original notebooks
- `official.csv`: supplied dataset

The existing notebook charts are preserved except for matching chart 2 colors to the other medication charts and adjusting chart 6 size/title and chart 8 axis label. The existing notebooks include XX national records in charts 1, 6 and 8; this is disclosed on the site. Before final submission, consider removing these records consistently and regenerating the corresponding charts. Tableau Public availability and browser rendering have not been verified here. Review reference links and add your group's literature references if required. The separate design/peer-review document is not included.
