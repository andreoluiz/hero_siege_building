#!/usr/bin/env python3
"""
Extrai os sprites oficiais de itens, charms, relíquias, poções e runas
diretamente da instalação local do Hero Siege (Steam) para um atlas offline
(assets/atlases/atlas_items.webp + data/items_atlas.js).
"""
import bz2
import json
import os
import re
import struct
import sys
from PIL import Image

DEFAULT_BIN = r"C:\Program Files (x86)\Steam\steamapps\common\HeroSiege\bin"
REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def decode_qoi(data: bytes) -> Image.Image:
    magic = data[:4]
    if magic == b"fioq":
        # GameMaker QOI (little-endian header: magic(4) + w(u16) + h(u16) + data_len(u32))
        _m, width, height, data_len = struct.unpack("<4sHHI", data[:12])
        pixels = bytearray(width * height * 4)
        index = [[0, 0, 0, 0] for _ in range(64)]
        r, g, b, a = 0, 0, 0, 255
        run = 0
        p = 12
        end = min(len(data), 12 + data_len)
        out_idx = 0
        total = width * height * 4

        while out_idx < total:
            if run > 0:
                run -= 1
            elif p < end:
                b1 = data[p]
                p += 1
                if (b1 & 0x80) == 0x00:
                    if (b1 & 0x40) == 0x00:  # QOI_RUN_8? No: 0x00..0x3F is QOI_INDEX? Wait: in GM QOI:
                        # 00xxxxxx (0x00-0x3F) = QOI_INDEX? Check UndertaleModTool QoiConverter:
                        # 010xxxxx (0x40-0x5F) = QOI_RUN_8 (len = (b1 & 0x1f) + 1)
                        # 011xxxxx (0x60-0x7F) = QOI_RUN_16 (len = (((b1 & 0x1f) << 8) | b2) + 33)
                        px = index[b1 & 0x3F]
                        r, g, b, a = px[0], px[1], px[2], px[3]
                    elif (b1 & 0x20) == 0x00:  # QOI_RUN_8 (0x40..0x5F)
                        run = (b1 & 0x1F)
                    else:  # QOI_RUN_16 (0x60..0x7F)
                        b2 = data[p]
                        p += 1
                        run = (((b1 & 0x1F) << 8) | b2) + 32
                elif (b1 & 0xC0) == 0x80:  # QOI_DIFF_8 (2-bit signed two's complement)
                    dr = (b1 >> 4) & 0x03
                    dg = (b1 >> 2) & 0x03
                    db = b1 & 0x03
                    r = (r + (dr - 4 if dr >= 2 else dr)) & 0xFF
                    g = (g + (dg - 4 if dg >= 2 else dg)) & 0xFF
                    b = (b + (db - 4 if db >= 2 else db)) & 0xFF
                elif (b1 & 0xE0) == 0xC0:  # QOI_DIFF_16 (5-bit R, 4-bit G, 4-bit B signed)
                    b2 = data[p]
                    p += 1
                    dr = b1 & 0x1F
                    dg = (b2 >> 4) & 0x0F
                    db = b2 & 0x0F
                    r = (r + (dr - 32 if dr >= 16 else dr)) & 0xFF
                    g = (g + (dg - 16 if dg >= 8 else dg)) & 0xFF
                    b = (b + (db - 16 if db >= 8 else db)) & 0xFF
                elif (b1 & 0xF0) == 0xE0:  # QOI_DIFF_24 (5-bit R, G, B, A signed)
                    b2 = data[p]
                    b3 = data[p + 1]
                    p += 2
                    merged = ((b1 & 0x0F) << 16) | (b2 << 8) | b3
                    dr = (merged >> 15) & 0x1F
                    dg = (merged >> 10) & 0x1F
                    db = (merged >> 5) & 0x1F
                    da = merged & 0x1F
                    r = (r + (dr - 32 if dr >= 16 else dr)) & 0xFF
                    g = (g + (dg - 32 if dg >= 16 else dg)) & 0xFF
                    b = (b + (db - 32 if db >= 16 else db)) & 0xFF
                    a = (a + (da - 32 if da >= 16 else da)) & 0xFF
                else:  # QOI_COLOR (0xF0..0xFF)
                    if b1 & 0x08:
                        r = data[p]; p += 1
                    if b1 & 0x04:
                        g = data[p]; p += 1
                    if b1 & 0x02:
                        b = data[p]; p += 1
                    if b1 & 0x01:
                        a = data[p]; p += 1
                index[(r ^ g ^ b ^ a) & 63] = [r, g, b, a]

            pixels[out_idx] = r
            pixels[out_idx + 1] = g
            pixels[out_idx + 2] = b
            pixels[out_idx + 3] = a
            out_idx += 4

        if p != end:
            print(f"  WARN fioq stream offset mismatch: p={p} vs end={end}")
        return Image.frombytes("RGBA", (width, height), bytes(pixels))

    magic, width, height, channels, _colorspace = struct.unpack(">4sIIBB", data[:14])
    if magic != b"qoif":
        raise ValueError(f"Invalid QOI magic: {magic!r}")
    pixels = bytearray(width * height * 4)
    index = [[0, 0, 0, 0] for _ in range(64)]
    r, g, b, a = 0, 0, 0, 255
    run = 0
    p = 14
    end = len(data) - 8
    out_idx = 0
    total = width * height * 4

    while out_idx < total:
        if run > 0:
            run -= 1
        elif p < end:
            b1 = data[p]
            p += 1
            if b1 == 0xFE:  # QOI_OP_RGB
                r, g, b = data[p], data[p + 1], data[p + 2]
                p += 3
            elif b1 == 0xFF:  # QOI_OP_RGBA
                r, g, b, a = data[p], data[p + 1], data[p + 2], data[p + 3]
                p += 4
            else:
                tag = b1 & 0xC0
                if tag == 0x00:  # QOI_OP_INDEX
                    px = index[b1]
                    r, g, b, a = px[0], px[1], px[2], px[3]
                elif tag == 0x40:  # QOI_OP_DIFF
                    r = (r + ((b1 >> 4) & 0x03) - 2) & 0xFF
                    g = (g + ((b1 >> 2) & 0x03) - 2) & 0xFF
                    b = (b + (b1 & 0x03) - 2) & 0xFF
                elif tag == 0x80:  # QOI_OP_LUMA
                    b2 = data[p]
                    p += 1
                    vg = (b1 & 0x3F) - 32
                    r = (r + vg - 8 + ((b2 >> 4) & 0x0F)) & 0xFF
                    g = (g + vg) & 0xFF
                    b = (b + vg - 8 + (b2 & 0x0F)) & 0xFF
                else:  # QOI_OP_RUN
                    run = b1 & 0x3F
            idx_pos = (r * 3 + g * 5 + b * 7 + a * 11) & 63
            index[idx_pos] = [r, g, b, a]

        pixels[out_idx] = r
        pixels[out_idx + 1] = g
        pixels[out_idx + 2] = b
        pixels[out_idx + 3] = a
        out_idx += 4

    return Image.frombytes("RGBA", (width, height), bytes(pixels))


def decode_yytex_bytes(raw: bytes) -> Image.Image:
    if raw[:4] == b"2zoq":
        # GameMaker BZip2 + QOI: '2zoq' (4) + w (2) + h (2) + uncompressed_len (4) + bz2 stream
        qoi_bytes = bz2.decompress(raw[12:])
        return decode_qoi(qoi_bytes)
    if raw[:4] == b"qoif":
        return decode_qoi(raw)
    if raw[:8] == b"\x89PNG\r\n\x1a\n":
        from io import BytesIO
        return Image.open(BytesIO(raw)).convert("RGBA")
    raise ValueError(f"Unsupported texture format: {raw[:8]!r}")


def collect_needed_sprites(repo_root: str) -> set:
    needed = set()
    files = [
        "catalog_db.js", "charms_db.js", "rings_db.js", "amulets_db.js",
        "potions_db.js", "runeword_sprites.js", "rare_charms_db.js", "rare_jewellery_db.js",
        "bosses_db.js", "keys_db.js", "satanic_crystal_db.js"
    ]
    for fn in files:
        p = os.path.join(repo_root, "data", fn)
        if not os.path.exists(p):
            continue
        txt = open(p, "r", encoding="utf-8", errors="ignore").read()
        for m in re.findall(r'(?:"s"|s|sprite)\s*:\s*"([^"]+)"', txt):
            if m and not m.startswith("assets/") and not m.startswith("http"):
                needed.add(m)
        for m in re.findall(r'"([A-Za-z0-9_]+_spr)"', txt):
            needed.add(m)
        for m in re.findall(r'sprite:([A-Za-z0-9_]+)', txt):
            needed.add(m)
        for m in re.findall(r'/([A-Za-z0-9_]+_spr)\.webp', txt):
            needed.add(m)
    # Sprites extras de fontes de drop no Codex + Runes + Tiered Gems + Crystals
    for extra in [
        "Mimic_spr", "Soul_Pillar_spr", "Goblin_Treasure_Down_spr",
        "Boots_Developer_Boots_spr", "Vengeful_Sentinel_Walk_Down_spr",
        "Satanic_Crystal_spr", "Demonic_Crystal_spr", "Jewel_Socket_High_spr"
    ]:
        needed.add(extra)
    for tier_p in ["Chipped_", "Flawed_", "", "Flawless_", "Perfect_"]:
        for gem_n in ["Ruby", "Emerald", "Sapphire", "Diamond", "Amethyst", "Topaz", "Skull"]:
            needed.add(f"{tier_p}{gem_n}_spr")
    for rune_n in [
        "Amn","Ber","Cham","Dol","El","Eld","Eth","Fal","Fawn","Flo","Gul","Hel",
        "Io","Ist","Ith","Jah","Jol","Jord","Kek","Ko","Lem","Lo","Lum","Mal",
        "Nef","Nju","Ohm","Ort","Pul","Ral","Shael","Sol","Sur","Sus","Tal",
        "Thul","Tir","Um","Vex","Zod"
    ]:
        needed.add(f"Rune_{rune_n}_spr")
    return needed


def main():
    bin_dir = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_BIN
    dw_path = os.path.join(bin_dir, "data.win")
    if not os.path.exists(dw_path):
        print(f"ERROR: data.win not found in {bin_dir}")
        sys.exit(1)

    needed = collect_needed_sprites(REPO_ROOT)
    print(f"Needed sprites: {len(needed)}")

    # Map external .yytex files by size for fast exact lookup + by name via TGIN
    yytex_by_size = {}
    for fn in os.listdir(bin_dir):
        if fn.endswith(".yytex"):
            fp = os.path.join(bin_dir, fn)
            sz = os.path.getsize(fp)
            yytex_by_size.setdefault(sz, []).append(fp)

    with open(dw_path, "rb") as f:
        magic, total_len = struct.unpack("<4sI", f.read(8))
        if magic != b"FORM":
            raise RuntimeError("Invalid data.win header")
        chunks = {}
        pos = 8
        while pos < total_len + 8:
            f.seek(pos)
            hdr = f.read(8)
            if len(hdr) < 8:
                break
            cname, clen = struct.unpack("<4sI", hdr)
            chunks[cname.decode("latin1")] = (pos + 8, clen)
            pos += 8 + clen

        def read_str(ptr):
            if ptr <= 0 or ptr >= total_len + 8:
                return ""
            f.seek(ptr)
            out = bytearray()
            while True:
                b = f.read(1)
                if not b or b == b"\x00":
                    break
                out.extend(b)
            return out.decode("utf-8", errors="replace")

        # Parse TXTR table
        txtr_off, _ = chunks["TXTR"]
        f.seek(txtr_off)
        txtr_cnt = struct.unpack("<I", f.read(4))[0]
        txtr_ptrs = struct.unpack(f"<{txtr_cnt}I", f.read(4 * txtr_cnt))
        txtr_info = []
        for p in txtr_ptrs:
            f.seek(p)
            scaled, mips, length, w, h, grp_idx, blob_ptr = struct.unpack("<7I", f.read(28))
            txtr_info.append({
                "length": length, "w": w, "h": h, "grp_idx": grp_idx, "blob_ptr": blob_ptr
            })

        # Parse TGIN to map sheet_id -> exact .yytex filename
        sheet_to_file = {}
        if "TGIN" in chunks:
            tgin_off, _ = chunks["TGIN"]
            f.seek(tgin_off)
            _ver, tgin_cnt = struct.unpack("<II", f.read(8))
            tgin_ptrs = struct.unpack(f"<{tgin_cnt}I", f.read(4 * tgin_cnt))
            for p in tgin_ptrs:
                f.seek(p)
                name_ptr, dir_ptr, load_type, _flags, tex_list_ptr = struct.unpack("<5I", f.read(20))
                gname = read_str(name_ptr)
                if tex_list_ptr > 0:
                    f.seek(tex_list_ptr)
                    cnt = struct.unpack("<I", f.read(4))[0]
                    if cnt > 0:
                        tids = struct.unpack(f"<{cnt}I", f.read(4 * cnt))
                        for idx_in_grp, tid in enumerate(tids):
                            cand = os.path.join(bin_dir, f"{gname}_tex_{idx_in_grp}.yytex")
                            if os.path.exists(cand):
                                sheet_to_file[tid] = cand

        # Parse SPRT -> first TPAG entry for every needed sprite
        sprt_off, _ = chunks["SPRT"]
        f.seek(sprt_off)
        sprt_cnt = struct.unpack("<I", f.read(4))[0]
        sprt_ptrs = struct.unpack(f"<{sprt_cnt}I", f.read(4 * sprt_cnt))

        sprite_rects = {}  # name -> (sheet_id, sx, sy, sw, sh, tx, ty, bw, bh)
        for p in sprt_ptrs:
            f.seek(p)
            name_ptr = struct.unpack("<I", f.read(4))[0]
            name = read_str(name_ptr)
            if name not in needed:
                continue
            f.seek(p)
            vals = struct.unpack("<24I", f.read(96))
            # Check GM2+ special version (-1 at index 14)
            if vals[14] == 0xFFFFFFFF:
                tpag_cnt = vals[21]
                tpag_ptr = vals[22] if tpag_cnt > 0 else 0
            else:
                tpag_cnt = vals[14]
                tpag_ptr = vals[15] if tpag_cnt > 0 else 0
            if tpag_ptr <= 0:
                continue
            f.seek(tpag_ptr)
            sx, sy, sw, sh, tx, ty, tw, th, bw, bh, sheet_id = struct.unpack("<11H", f.read(22))
            sprite_rects[name] = (sheet_id, sx, sy, sw, sh, tx, ty, bw, bh)

        print(f"Resolved TPAG rects: {len(sprite_rects)} / {len(needed)}")

        # Load only the required texture sheets
        needed_sheets = sorted(set(v[0] for v in sprite_rects.values()))
        print(f"Texture sheets to decode: {len(needed_sheets)} -> {needed_sheets}")

        sheet_imgs = {}
        for sid in needed_sheets:
            info = txtr_info[sid]
            raw = None
            if info["blob_ptr"] > 0 and info["length"] > 0:
                f.seek(info["blob_ptr"])
                raw = f.read(info["length"])
            else:
                fp = sheet_to_file.get(sid)
                if not fp:
                    cands = yytex_by_size.get(info["length"], [])
                    if cands:
                        fp = cands[0]
                if fp and os.path.exists(fp):
                    raw = open(fp, "rb").read()
            if not raw:
                print(f"  WARN: missing texture sheet {sid} (len={info['length']})")
                continue
            sheet_imgs[sid] = decode_yytex_bytes(raw)
            print(f"  Decoded sheet {sid}: {sheet_imgs[sid].size}")

    # Crop all sprites and pack into a single shelf-packed atlas
    cropped = []
    for name, (sid, sx, sy, sw, sh, tx, ty, bw, bh) in sorted(sprite_rects.items()):
        sheet = sheet_imgs.get(sid)
        if not sheet or sw == 0 or sh == 0:
            continue
        crop = sheet.crop((sx, sy, sx + sw, sy + sh))
        # Trim transparent border only if needed; keep original tight crop (sw x sh)
        cropped.append((name, crop))

    # Sort by height descending for compact shelf packing
    cropped.sort(key=lambda item: (-item[1].height, -item[1].width, item[0]))

    ATLAS_W = 2048
    PAD = 2
    x = PAD
    y = PAD
    row_h = 0
    placements = []
    for name, im in cropped:
        w, h = im.size
        if x + w + PAD > ATLAS_W:
            x = PAD
            y += row_h + PAD
            row_h = 0
        placements.append((name, im, x, y, w, h))
        x += w + PAD
        if h > row_h:
            row_h = h

    atlas_h = y + row_h + PAD
    atlas = Image.new("RGBA", (ATLAS_W, atlas_h), (0, 0, 0, 0))
    atlas_map = {"_meta": [ATLAS_W, atlas_h]}
    for name, im, px, py, w, h in placements:
        atlas.paste(im, (px, py))
        atlas_map[name] = [px, py, w, h]

    out_webp = os.path.join(REPO_ROOT, "assets", "atlases", "atlas_items.webp")
    os.makedirs(os.path.dirname(out_webp), exist_ok=True)
    atlas.save(out_webp, "WEBP", lossless=True, quality=90, method=4)

    out_js = os.path.join(REPO_ROOT, "data", "items_atlas.js")
    with open(out_js, "w", encoding="utf-8") as jf:
        jf.write("// Auto-generated from local Hero Siege Steam installation by scripts/extract_game_sprites.py\n")
        jf.write("window.ITEMS_ATLAS = ")
        json.dump(atlas_map, jf, separators=(",", ":"))
        jf.write(";\n")

    sz_kb = os.path.getsize(out_webp) / 1024
    print(f"SUCCESS: Packed {len(placements)} sprites into {out_webp} ({ATLAS_W}x{atlas_h}, {sz_kb:.1f} KB)")
    print(f"SUCCESS: Wrote {out_js}")


if __name__ == "__main__":
    main()
