# Asset Licenses — Jerusalem 3D v3.0+

All newly added photographic HDRI sky environments and scanned PBR material maps in Jerusalem 3D v3.0 are sourced from [Poly Haven](https://polyhaven.com/) under the **CC0 1.0 Universal (Public Domain Dedication)** license, which permits free commercial and non-commercial use, modification, and redistribution without attribution requirements (documented here for full provenance and transparency).

## New Assets Added in v3.0

| Local Path | Asset Name | Category | Resolution / Format | Source URL | License |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `public/hdri/kloppenheim_06_puresky_1k.hdr` | Kloppenheim 06 (Pure Sky) | HDRI Sky & IBL | 1K Radiance `.hdr` | https://polyhaven.com/a/kloppenheim_06_puresky | **CC0 1.0 Universal** |
| `public/textures/cc0/sandstone_blocks_05_diff_1k.jpg`<br>`public/textures/cc0/sandstone_blocks_05_nor_gl_1k.jpg`<br>`public/textures/cc0/sandstone_blocks_05_rough_1k.jpg` | Sandstone Blocks 05 | Scanned Ashlar Stone (Albedo / Normal / Roughness) | 1024×1024 JPEG | https://polyhaven.com/a/sandstone_blocks_05 | **CC0 1.0 Universal** |
| `public/textures/cc0/white_sandstone_blocks_02_diff_1k.jpg`<br>`public/textures/cc0/white_sandstone_blocks_02_nor_gl_1k.jpg`<br>`public/textures/cc0/white_sandstone_blocks_02_rough_1k.jpg` | White Sandstone Blocks 02 | Scanned Dressed Limestone & Steps (Albedo / Normal / Roughness) | 1024×1024 JPEG | https://polyhaven.com/a/white_sandstone_blocks_02 | **CC0 1.0 Universal** |
| `public/textures/cc0/stone_tiles_02_diff_1k.jpg`<br>`public/textures/cc0/stone_tiles_02_nor_gl_1k.jpg`<br>`public/textures/cc0/stone_tiles_02_rough_1k.jpg` | Stone Tiles 02 | Scanned Esplanade Courtyard Paving (Albedo / Normal / Roughness) | 1024×1024 JPEG | https://polyhaven.com/a/stone_tiles_02 | **CC0 1.0 Universal** |
| `public/textures/cc0/dirt_diff_1k.jpg`<br>`public/textures/cc0/dirt_nor_gl_1k.jpg`<br>`public/textures/cc0/dirt_rough_1k.jpg` | Dirt | Scanned Judean Dry Earth Terrain (Albedo / Normal / Roughness) | 1024×1024 JPEG | https://polyhaven.com/a/dirt | **CC0 1.0 Universal** |
| `public/textures/cc0/rocks_ground_02_diff_1k.jpg`<br>`public/textures/cc0/rocks_ground_02_nor_gl_1k.jpg`<br>`public/textures/cc0/rocks_ground_02_rough_1k.jpg` | Rocks Ground 02 | Scanned Judean Soil & Rocky Ground (Albedo / Normal / Roughness) | 1024×1024 JPEG | https://polyhaven.com/a/rocks_ground_02 | **CC0 1.0 Universal** |
| `public/textures/cc0/weathered_brown_planks_diff_1k.jpg`<br>`public/textures/cc0/weathered_brown_planks_nor_gl_1k.jpg`<br>`public/textures/cc0/weathered_brown_planks_rough_1k.jpg` | Weathered Brown Planks | Scanned Aged Cedar Wood (Albedo / Normal / Roughness) | 1024×1024 JPEG | https://polyhaven.com/a/weathered_brown_planks | **CC0 1.0 Universal** |
| `public/textures/cc0/fabric_pattern_07_diff_1k.jpg`<br>`public/textures/cc0/fabric_pattern_07_nor_gl_1k.jpg`<br>`public/textures/cc0/fabric_pattern_07_rough_1k.jpg` | Fabric Pattern 07 | Scanned Woven Linen Awnings & Robes (Albedo / Normal / Roughness) | 1024×1024 JPEG | https://polyhaven.com/a/fabric_pattern_07 | **CC0 1.0 Universal** |

## Ambient Audio (Phase 4)
- `src/core/soundscape.ts` — Procedural Web Audio API ambient soundscape (`water`, `crowd`, `colonnade`, `chamber`, `tension`). Synthesized entirely in real time inside the browser using filtered noise and subtle sine harmonics; **off by default** with user opt-in mute/unmute controls. Zero external audio samples or third-party recordings are bundled (original repository code, same license as this repository).

## Procedural / Parametric Geometry & Existing Assets
- All 3D architectural and living-world models (beveled Herodian ashlar blocks, alternating wide/narrow Southern Steps, voussoir-arched Double & Triple Gates, bronze lamp standards, stepped mikva'ot, wooden market stalls, terracotta amphorae, sculpted Mediterranean cypresses, sheep/donkeys, and animated draped-tunic pilgrims) are generated procedurally in TypeScript/Three.js within this repository (original project code).
- All 27 existing v2.0 4K specialty textures (`public/textures/*-4k_*.jpg`), DEM heightmap data (`public/data/`, `src/data/bedrock-grid.json`), and historical plates (`public/plates/`) are preserved unchanged.
