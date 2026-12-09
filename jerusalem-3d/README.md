# Jerusalem AD 30–33 — Second Temple 3D Architectural Model
**耶路撒冷第二聖殿時期（主後 30–33 年）博物館級三維建築模型**

An interactive **Node.js + Vite + React Three Fiber (TypeScript)** 3D architectural model of First-Century Jerusalem styled after the Israel Museum's 1:50 Holyland Model, with bilingual **English / 繁體中文** UI, 4 chronological Jesus-era layers, and R. Steven Notley's 7-stage Last Day journey reconstruction.

## Quick Start

```bash
npm install
npm run verify   # Run headless geometric & historical checks (Middot + Ritmeyer + Notley)
npm run dev      # Start local Vite dev server
npm run build    # Type-check & build production bundle for GitHub Pages / Vercel
```

## Keyboard Shortcuts & Deep Links
- `X` — Toggle Herod's Temple Sanctuary cutaway (Holy Place, Veil, empty Holy of Holies)
- `R` — Toggle roofs on Royal Stoa & perimeter colonnades
- `Q` — Toggle Ritmeyer's pre-Herodian 500-cubit sacred square (`262.5 × 262.5 m`, `4.2°` skew)
- `M` — Toggle Ottoman / Modern Old City wall outline overlay
- `L` — Toggle 3D landmark labels
- Deep links: `?lang=zh-Hant&stage=5` (opens directly in Traditional Chinese at Stage 5: Herod's Royal Palace)

## Scholarly Grounding
- **Leen & Kathleen Ritmeyer**, *Jerusalem: The Temple Mount* (Carta, 2015): `52.5 cm` royal cubit, `500 × 500` cubit sacred square, Herodian retaining walls (`485 m` W / `278 m` S), Antonia rockscarp (`9.75 m`), flat/metal-plated Royal Stoa roof (no pre-AD 70 terracotta tiles), and bedrock elevations (`743 m` Moriah, `773 m` Western Hill).
- **R. Steven Notley**, *Jerusalem: City of the Great King* (Carta, 2015): First & Second Walls (excluding Agrippa I's A.D. 41–44 Third Wall), Herod's Royal Palace (Praetorium) + 3 towers, Hasmonean Palace, Pools of Siloam (`68.6 m`) & Bethesda, Golgotha quarry outside the Second Wall, and the 7-stage Last Day route (pp. 39–45).
- **Open-source architectural & geospatial references**: `openbibleinfo/3D-Temple-Mount` (MIT), `openbibleinfo/Bible-Geocoding-Data` (CC-BY-4.0), Copernicus GLO-30 DEM (OpenTopography).
