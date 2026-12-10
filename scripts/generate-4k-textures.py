#!/usr/bin/env python3
"""
4K (4096x4096) Photographic PBR Texture Generator for Second Temple Jerusalem (c. AD 30-33).

Generates seamless, tileable 4096x4096 Albedo, Normal (tangent-space OpenGL), and Roughness
maps in public/textures/ for museum-grade photographic realism:
  1. herodian-ashlar-4k   (drafted-margin Herodian retaining walls & fortress towers)
  2. dressed-limestone-4k (finely dressed Jerusalem Meleke ashlar for courts & palaces)
  3. temple-marble-4k     (veined white/cream Proconnesian & Judean marble for Sanctuary)
  4. gilded-gold-4k       (hand-hammered 24k gold cladding with riveted panel seams)
  5. corinthian-bronze-4k (cast Corinthian bronze coffered gate panels & studs)
  6. esplanade-paving-4k  (large Herodian limestone flagstones with worn pedestrian sheen)
  7. metal-roof-4k        (standing-seam hammered lead-copper roof; NO pre-70 terracotta)
  8. plaster-house-4k     (hand-troweled Judean lime-wash stucco over rubble masonry)
  9. bedrock-terrain-4k   (stratified Judean limestone bedrock & Mediterranean terra rossa)
"""
import os
import time
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, sobel

SIZE = 4096
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(ROOT, "public", "textures")
os.makedirs(OUT_DIR, exist_ok=True)


def tileable_fbm(size: int, octaves: list[tuple[int, float]], seed: int) -> np.ndarray:
    """Fast seamless periodic multi-octave noise using FFT-filtered white noise + bilinear/cubic upsampling."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((size, size), dtype=np.float32)
    total_w = 0.0
    for freq, weight in octaves:
        # Generate small periodic grid and smoothly upsample with wrap-around
        g = rng.standard_normal((freq, freq)).astype(np.float32)
        # Upsample via PIL bicubic on wrapped padded grid for seamless periodicity
        pad = 2
        g_pad = np.pad(g, pad, mode="wrap")
        # Map [pad .. freq+pad] cleanly to [0 .. size]
        img = Image.fromarray(g_pad, mode="F")
        up_full = int(round(size * (freq + 2 * pad) / freq))
        img_up = img.resize((up_full, up_full), resample=Image.Resampling.BICUBIC)
        arr = np.asarray(img_up, dtype=np.float32)
        start = int(round(size * pad / freq))
        crop = arr[start : start + size, start : start + size]
        if crop.shape != (size, size):
            crop = np.asarray(
                Image.fromarray(crop, mode="F").resize((size, size), resample=Image.Resampling.BILINEAR),
                dtype=np.float32,
            )
        acc += crop * weight
        total_w += weight
    acc /= max(1e-6, total_w)
    # Normalize to [0, 1]
    lo, hi = np.percentile(acc, [1.0, 99.0])
    return np.clip((acc - lo) / max(1e-5, hi - lo), 0.0, 1.0)


def height_to_normal(height: np.ndarray, strength: float = 3.5) -> np.ndarray:
    """Convert normalized [0,1] heightfield to OpenGL tangent-space RGB normal map (uint8)."""
    dx = sobel(height, axis=1, mode="wrap") * strength
    dy = sobel(height, axis=0, mode="wrap") * strength
    dz = np.ones_like(height, dtype=np.float32)
    inv_len = 1.0 / np.sqrt(dx * dx + dy * dy + dz * dz + 1e-8)
    nx = (-dx * inv_len) * 0.5 + 0.5
    ny = (dy * inv_len) * 0.5 + 0.5
    nz = (dz * inv_len) * 0.5 + 0.5
    rgb = np.stack([nx, ny, nz], axis=-1)
    return np.clip(rgb * 255.0, 0, 255).astype(np.uint8)


def save_pbr_triplet(name: str, albedo_rgb: np.ndarray, height: np.ndarray, roughness: np.ndarray, normal_strength: float):
    t0 = time.time()
    albedo_u8 = np.clip(albedo_rgb, 0, 255).astype(np.uint8)
    normal_u8 = height_to_normal(height, strength=normal_strength)
    rough_u8 = np.clip(roughness * 255.0, 0, 255).astype(np.uint8)

    p_alb = os.path.join(OUT_DIR, f"{name}_albedo.jpg")
    p_nrm = os.path.join(OUT_DIR, f"{name}_normal.jpg")
    p_rgh = os.path.join(OUT_DIR, f"{name}_roughness.jpg")

    Image.fromarray(albedo_u8, mode="RGB").save(p_alb, quality=86, optimize=True, progressive=True)
    Image.fromarray(normal_u8, mode="RGB").save(p_nrm, quality=82, optimize=True, progressive=True)
    Image.fromarray(rough_u8, mode="L").save(p_rgh, quality=80, optimize=True, progressive=True)

    kb = (os.path.getsize(p_alb) + os.path.getsize(p_nrm) + os.path.getsize(p_rgh)) / 1024.0
    print(f"  [{name}] 4096x4096 PBR triplet saved ({kb/1024:.2f} MB) in {time.time()-t0:.1f}s")


def gen_herodian_ashlar():
    """Authentic Herodian drafted-margin Jerusalem Meleke limestone ashlar (diminishing courses)."""
    grain_hi = tileable_fbm(SIZE, [(16, 0.45), (64, 0.3), (256, 0.17), (512, 0.08)], seed=101)
    weather = tileable_fbm(SIZE, [(4, 0.55), (12, 0.3), (32, 0.15)], seed=102)
    fine_pit = tileable_fbm(SIZE, [(128, 0.5), (384, 0.5)], seed=103)

    # 12 diminishing courses summing exactly to 4096 px
    course_h = [420, 400, 384, 368, 352, 340, 328, 316, 308, 300, 292, 288]
    assert sum(course_h) == SIZE

    height = np.zeros((SIZE, SIZE), dtype=np.float32)
    tone_map = np.zeros((SIZE, SIZE), dtype=np.float32)
    mortar_mask = np.zeros((SIZE, SIZE), dtype=np.float32)
    margin_mask = np.zeros((SIZE, SIZE), dtype=np.float32)

    rng = np.random.default_rng(104)
    y = 0
    for r_idx, ch in enumerate(course_h):
        cols = 4 if r_idx < 4 else (5 if r_idx < 8 else 6)
        bw = SIZE // cols
        shift = (r_idx % 2) * (bw // 2)
        xs = (np.arange(SIZE) + shift) % SIZE
        col_id = np.minimum(cols - 1, xs // bw)
        lx = xs - col_id * bw  # local x in block [0..bw-1]
        ly = np.arange(ch)[:, None]  # local y in block [0..ch-1]
        lx2 = lx[None, :]

        # Per-block color & warm limestone variation
        block_tones = rng.uniform(-1.0, 1.0, size=cols).astype(np.float32)
        tone_map[y : y + ch, :] = block_tones[col_id][None, :]

        # Mortar joint (deep dark recess, ~7px)
        m_w = 7
        is_mortar = (lx2 < m_w) | (lx2 >= bw - m_w) | (ly < m_w) | (ly >= ch - m_w)
        # Herodian drafted margin (~34px chisel-tooled recessed frame)
        d_m = 36
        is_margin = (~is_mortar) & ((lx2 < d_m) | (lx2 >= bw - d_m) | (ly < d_m) | (ly >= ch - d_m))
        # Bevel transition into proud flat boss (~18px)
        b_m = d_m + 18
        dist_in = np.minimum(np.minimum(lx2 - d_m, bw - d_m - lx2), np.minimum(ly - d_m, ch - d_m - ly))
        boss_ramp = np.clip(dist_in / 18.0, 0.0, 1.0)

        h_block = np.where(is_mortar, 0.08, np.where(is_margin, 0.48, 0.56 + 0.34 * boss_ramp))
        height[y : y + ch, :] = h_block
        mortar_mask[y : y + ch, :] = is_mortar.astype(np.float32)
        margin_mask[y : y + ch, :] = is_margin.astype(np.float32)
        y += ch

    # Add fine chisel marks on margins & natural limestone micro-pitting
    height = gaussian_filter(height, sigma=1.6, mode="wrap")
    height = np.clip(height + (grain_hi - 0.5) * 0.14 + (fine_pit - 0.5) * 0.08, 0.0, 1.0)

    # Photographic Jerusalem Meleke limestone albedo (warm honey-ivory-ochre)
    base_r = 224.0 + tone_map * 14.0 + (grain_hi - 0.5) * 24.0 - (weather - 0.5) * 18.0
    base_g = 208.0 + tone_map * 12.0 + (grain_hi - 0.5) * 21.0 - (weather - 0.5) * 19.0
    base_b = 178.0 + tone_map * 10.0 + (grain_hi - 0.5) * 18.0 - (weather - 0.5) * 20.0

    # Slight darkening in drafted margins & deep umber-grey in mortar crevices
    margin_ao = 1.0 - margin_mask * 0.07
    mortar_ao = 1.0 - mortar_mask * 0.46
    r = base_r * margin_ao * mortar_ao
    g = base_g * margin_ao * mortar_ao
    b = base_b * margin_ao * mortar_ao

    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.76 + (1.0 - grain_hi) * 0.14 + mortar_mask * 0.12 + margin_mask * 0.05, 0.55, 0.98)
    save_pbr_triplet("herodian-ashlar-4k", albedo, height, roughness, normal_strength=4.8)


def gen_dressed_limestone():
    """Finely dressed smooth-jointed Jerusalem ashlar for Temple Courts & Palaces."""
    grain = tileable_fbm(SIZE, [(16, 0.4), (64, 0.35), (256, 0.25)], seed=201)
    veins = tileable_fbm(SIZE, [(8, 0.5), (32, 0.5)], seed=202)
    rows, cols = 16, 8
    rh, cw = SIZE // rows, SIZE // cols
    ys = np.arange(SIZE)
    row_id = ys // rh
    ly = ys % rh

    height = np.ones((SIZE, SIZE), dtype=np.float32) * 0.82
    tone = np.zeros((SIZE, SIZE), dtype=np.float32)
    mortar = np.zeros((SIZE, SIZE), dtype=np.float32)
    rng = np.random.default_rng(203)

    for r in range(rows):
        y0, y1 = r * rh, (r + 1) * rh
        shift = (r % 2) * (cw // 2)
        xs = (np.arange(SIZE) + shift) % SIZE
        cid = xs // cw
        lx = xs % cw
        tvals = rng.uniform(-1.0, 1.0, size=cols).astype(np.float32)
        tone[y0:y1, :] = tvals[cid][None, :]
        m = (lx[None, :] < 4) | (lx[None, :] >= cw - 4) | (ly[y0:y1, None] < 4) | (ly[y0:y1, None] >= rh - 4)
        mortar[y0:y1, :] = m.astype(np.float32)
        height[y0:y1, :] = np.where(m, 0.25, 0.84)

    height = gaussian_filter(height, sigma=1.2, mode="wrap")
    height = np.clip(height + (grain - 0.5) * 0.10, 0.0, 1.0)

    r = (234.0 + tone * 9.0 + (grain - 0.5) * 18.0 - (veins - 0.5) * 10.0) * (1.0 - mortar * 0.32)
    g = (222.0 + tone * 8.5 + (grain - 0.5) * 16.0 - (veins - 0.5) * 11.0) * (1.0 - mortar * 0.32)
    b = (197.0 + tone * 7.0 + (grain - 0.5) * 14.0 - (veins - 0.5) * 12.0) * (1.0 - mortar * 0.32)
    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.68 + (1.0 - grain) * 0.16 + mortar * 0.16, 0.48, 0.96)
    save_pbr_triplet("dressed-limestone-4k", albedo, height, roughness, normal_strength=3.2)


def gen_temple_marble():
    """Luminous Proconnesian / Judean white marble with organic calcite veining."""
    n1 = tileable_fbm(SIZE, [(6, 0.5), (18, 0.3), (64, 0.2)], seed=301)
    n2 = tileable_fbm(SIZE, [(12, 0.45), (48, 0.35), (192, 0.2)], seed=302)
    micro = tileable_fbm(SIZE, [(128, 0.5), (384, 0.5)], seed=303)

    # Periodic marble vein wave warped by fBm
    coords = np.linspace(0, 2.0 * np.pi, SIZE, endpoint=False, dtype=np.float32)
    X, Y = np.meshgrid(coords, coords)
    wave = np.sin(X * 2.0 + Y * 1.0 + n1 * 7.5 + n2 * 2.8)
    vein = np.power(np.abs(wave), 0.35)  # 0 at dark vein center, 1 in luminous white marble

    # Subtle large ashlar marble slab joints (8x4 slabs)
    rh, cw = SIZE // 8, SIZE // 4
    ys = np.arange(SIZE) % rh
    xs = np.arange(SIZE) % cw
    joint = ((ys[:, None] < 3) | (xs[None, :] < 3)).astype(np.float32)

    r = (244.0 - (1.0 - vein) * 26.0 + (micro - 0.5) * 8.0) * (1.0 - joint * 0.18)
    g = (239.0 - (1.0 - vein) * 28.0 + (micro - 0.5) * 8.0) * (1.0 - joint * 0.18)
    b = (228.0 - (1.0 - vein) * 32.0 + (micro - 0.5) * 8.0) * (1.0 - joint * 0.18)

    height = np.clip(0.85 - joint * 0.38 - (1.0 - vein) * 0.06 + (micro - 0.5) * 0.04, 0.0, 1.0)
    height = gaussian_filter(height, sigma=0.9, mode="wrap")
    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.28 + (1.0 - vein) * 0.14 + joint * 0.38 + (micro - 0.5) * 0.06, 0.18, 0.85)
    save_pbr_triplet("temple-marble-4k", albedo, height, roughness, normal_strength=2.2)


def gen_gilded_gold():
    """Hand-hammered 24k gold cladding panels with subtle repousse dimples & panel seams."""
    hammer = tileable_fbm(SIZE, [(32, 0.45), (96, 0.35), (256, 0.2)], seed=401)
    patina = tileable_fbm(SIZE, [(8, 0.6), (24, 0.4)], seed=402)
    step = SIZE // 8
    xs = np.arange(SIZE) % step
    ys = np.arange(SIZE) % step
    seam = ((xs[None, :] < 5) | (ys[:, None] < 5)).astype(np.float32)
    bevel = ((xs[None, :] < 18) | (xs[None, :] > step - 18) | (ys[:, None] < 18) | (ys[:, None] > step - 18)).astype(np.float32)

    height = np.clip(0.75 + (hammer - 0.5) * 0.16 - seam * 0.45 - bevel * 0.08, 0.0, 1.0)
    height = gaussian_filter(height, sigma=1.0, mode="wrap")

    r = (228.0 + (hammer - 0.5) * 16.0 - patina * 18.0) * (1.0 - seam * 0.35)
    g = (188.0 + (hammer - 0.5) * 14.0 - patina * 22.0) * (1.0 - seam * 0.35)
    b = (82.0 + (hammer - 0.5) * 10.0 - patina * 14.0) * (1.0 - seam * 0.35)
    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.20 + patina * 0.18 + seam * 0.35 + (1.0 - hammer) * 0.08, 0.14, 0.78)
    save_pbr_triplet("gilded-gold-4k", albedo, height, roughness, normal_strength=2.8)


def gen_corinthian_bronze():
    """Cast Corinthian bronze coffered gate panels with ornate raised frames & patina."""
    grain = tileable_fbm(SIZE, [(24, 0.5), (96, 0.3), (256, 0.2)], seed=501)
    patina = tileable_fbm(SIZE, [(6, 0.55), (20, 0.45)], seed=502)
    cell = SIZE // 8
    lx = np.arange(SIZE) % cell
    ly = np.arange(SIZE) % cell
    frame = ((lx[None, :] < 34) | (lx[None, :] >= cell - 34) | (ly[:, None] < 34) | (ly[:, None] >= cell - 34)).astype(np.float32)
    inner = ((lx[None, :] >= 62) & (lx[None, :] < cell - 62) & (ly[:, None] >= 62) & (ly[:, None] < cell - 62)).astype(np.float32)
    # Center boss medallion in each coffer
    dx = lx[None, :] - cell / 2.0
    dy = ly[:, None] - cell / 2.0
    boss = (np.sqrt(dx * dx + dy * dy) < 42.0).astype(np.float32)

    height = np.clip(0.45 + frame * 0.32 + inner * 0.14 + boss * 0.25 + (grain - 0.5) * 0.08, 0.0, 1.0)
    height = gaussian_filter(height, sigma=1.4, mode="wrap")

    r = 148.0 + (frame + boss) * 22.0 - patina * 24.0 + (grain - 0.5) * 12.0
    g = 114.0 + (frame + boss) * 16.0 - patina * 14.0 + (grain - 0.5) * 10.0
    b = 68.0 + (frame + boss) * 10.0 - patina * 6.0 + (grain - 0.5) * 8.0
    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.32 + patina * 0.24 + (1.0 - frame) * 0.10, 0.20, 0.82)
    save_pbr_triplet("corinthian-bronze-4k", albedo, height, roughness, normal_strength=4.0)


def gen_esplanade_paving():
    """Large Herodian limestone flagstones in running bond with worn sheen & dusty joints."""
    grain = tileable_fbm(SIZE, [(16, 0.4), (64, 0.35), (256, 0.25)], seed=601)
    dust = tileable_fbm(SIZE, [(6, 0.5), (20, 0.5)], seed=602)
    rows, cols = 16, 8
    rh, cw = SIZE // rows, SIZE // cols
    ys = np.arange(SIZE)
    ly = ys % rh

    height = np.ones((SIZE, SIZE), dtype=np.float32) * 0.82
    tone = np.zeros((SIZE, SIZE), dtype=np.float32)
    joint = np.zeros((SIZE, SIZE), dtype=np.float32)
    rng = np.random.default_rng(603)

    for r in range(rows):
        y0, y1 = r * rh, (r + 1) * rh
        shift = (r % 2) * (cw // 2)
        xs = (np.arange(SIZE) + shift) % SIZE
        cid = xs // cw
        lx = xs % cw
        tvals = rng.uniform(-1.0, 1.0, size=cols).astype(np.float32)
        tone[y0:y1, :] = tvals[cid][None, :]
        j = (lx[None, :] < 6) | (lx[None, :] >= cw - 6) | (ly[y0:y1, None] < 6) | (ly[y0:y1, None] >= rh - 6)
        joint[y0:y1, :] = j.astype(np.float32)
        height[y0:y1, :] = np.where(j, 0.22, 0.84)

    height = gaussian_filter(height, sigma=1.4, mode="wrap")
    height = np.clip(height + (grain - 0.5) * 0.12, 0.0, 1.0)

    r = (232.0 + tone * 11.0 + (grain - 0.5) * 18.0 - dust * 10.0) * (1.0 - joint * 0.30)
    g = (221.0 + tone * 10.0 + (grain - 0.5) * 16.0 - dust * 10.0) * (1.0 - joint * 0.30)
    b = (198.0 + tone * 9.0 + (grain - 0.5) * 15.0 - dust * 11.0) * (1.0 - joint * 0.30)
    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.64 + dust * 0.18 + joint * 0.24, 0.42, 0.96)
    save_pbr_triplet("esplanade-paving-4k", albedo, height, roughness, normal_strength=3.6)


def gen_metal_roof():
    """Standing-seam hammered lead-copper roofing panels (Ritmeyer p. 69; NO terracotta tiles)."""
    ox = tileable_fbm(SIZE, [(8, 0.45), (32, 0.35), (128, 0.2)], seed=701)
    streak = tileable_fbm(SIZE, [(4, 0.5), (16, 0.5)], seed=702)
    rib_w = SIZE // 32  # 32 standing seams across tile
    lx = np.arange(SIZE) % rib_w
    rib = ((lx < 8) | (lx >= rib_w - 8)).astype(np.float32)[None, :]
    cross = ((np.arange(SIZE) % (SIZE // 8)) < 5).astype(np.float32)[:, None]

    height = np.clip(0.45 + rib * 0.42 - cross * 0.18 + (ox - 0.5) * 0.08, 0.0, 1.0)
    height = gaussian_filter(height, sigma=1.2, mode="wrap")

    r = 128.0 + rib * 16.0 - ox * 18.0 + (streak - 0.5) * 10.0
    g = 136.0 + rib * 16.0 - ox * 14.0 + (streak - 0.5) * 10.0
    b = 132.0 + rib * 14.0 - ox * 12.0 + (streak - 0.5) * 10.0
    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.42 + ox * 0.25 - rib * 0.08, 0.26, 0.80)
    save_pbr_triplet("metal-roof-4k", albedo, height, roughness, normal_strength=4.0)


def gen_plaster_house():
    """Hand-troweled Judean lime-wash stucco over rubble masonry for city dwellings."""
    broad = tileable_fbm(SIZE, [(4, 0.5), (12, 0.3), (32, 0.2)], seed=801)
    trowel = tileable_fbm(SIZE, [(32, 0.45), (96, 0.35), (256, 0.2)], seed=802)
    fine = tileable_fbm(SIZE, [(192, 0.5), (512, 0.5)], seed=803)

    height = np.clip(0.5 + (broad - 0.5) * 0.22 + (trowel - 0.5) * 0.26 + (fine - 0.5) * 0.14, 0.0, 1.0)
    r = 228.0 + (broad - 0.5) * 20.0 + (trowel - 0.5) * 14.0
    g = 216.0 + (broad - 0.5) * 19.0 + (trowel - 0.5) * 13.0
    b = 192.0 + (broad - 0.5) * 17.0 + (trowel - 0.5) * 12.0
    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.84 + (1.0 - trowel) * 0.12, 0.72, 0.98)
    save_pbr_triplet("plaster-house-4k", albedo, height, roughness, normal_strength=2.6)


def gen_bedrock_terrain():
    """Stratified Judean limestone bedrock, warm Mediterranean terra rossa, & hillside scree."""
    macro = tileable_fbm(SIZE, [(4, 0.5), (12, 0.3), (32, 0.2)], seed=901)
    rock = tileable_fbm(SIZE, [(24, 0.4), (96, 0.35), (256, 0.25)], seed=902)
    pebble = tileable_fbm(SIZE, [(128, 0.5), (512, 0.5)], seed=903)

    # Sedimentary limestone strata bands
    y_coord = np.linspace(0, 2.0 * np.pi * 10.0, SIZE, endpoint=False, dtype=np.float32)[:, None]
    strata = 0.5 + 0.5 * np.sin(y_coord + macro * 6.0)

    height = np.clip(0.45 + strata * 0.20 + (rock - 0.5) * 0.32 + (pebble - 0.5) * 0.16, 0.0, 1.0)

    # Blend pale Judean limestone rock with warm Mediterranean terra rossa earth
    is_rock = np.clip((rock - 0.35) * 2.2, 0.0, 1.0)
    soil_r, soil_g, soil_b = 186.0, 158.0, 124.0
    rock_r, rock_g, rock_b = 220.0, 208.0, 184.0

    r = soil_r * (1 - is_rock) + rock_r * is_rock + (pebble - 0.5) * 18.0
    g = soil_g * (1 - is_rock) + rock_g * is_rock + (pebble - 0.5) * 16.0
    b = soil_b * (1 - is_rock) + rock_b * is_rock + (pebble - 0.5) * 14.0
    albedo = np.stack([r, g, b], axis=-1)
    roughness = np.clip(0.88 + (1.0 - is_rock) * 0.08 + (pebble - 0.5) * 0.06, 0.78, 0.99)
    save_pbr_triplet("bedrock-terrain-4k", albedo, height, roughness, normal_strength=4.2)


def main():
    t_start = time.time()
    print(f"Generating 9 x 4096x4096 (4K) PBR texture triplets into {OUT_DIR} ...")
    gen_herodian_ashlar()
    gen_dressed_limestone()
    gen_temple_marble()
    gen_gilded_gold()
    gen_corinthian_bronze()
    gen_esplanade_paving()
    gen_metal_roof()
    gen_plaster_house()
    gen_bedrock_terrain()
    print(f"All 27 4K PBR texture maps completed in {time.time() - t_start:.1f}s.")


if __name__ == "__main__":
    main()
