#!/usr/bin/env python3
"""Post-cap-add patcher for CEODORA v3.3 Android project:
- Adds INTERNET, RECORD_AUDIO, MODIFY_AUDIO_SETTINGS & POST_NOTIFICATIONS permissions
- Copies CEODORA icons into mipmap-* folders when available
- Sets bright brand Indigo (#4f46e5) primary colors
"""
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "android" / "app" / "src" / "main" / "AndroidManifest.xml"
RES_DIR = ROOT / "android" / "app" / "src" / "main" / "res"
ICON_SRC = ROOT / "assets" / "icons"

PERMISSIONS = [
    "android.permission.INTERNET",
    "android.permission.RECORD_AUDIO",
    "android.permission.MODIFY_AUDIO_SETTINGS",
    "android.permission.POST_NOTIFICATIONS",
]

DENSITY_MAP = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}


def patch_manifest() -> None:
    if not MANIFEST.exists():
        raise FileNotFoundError(f"Manifest not found: {MANIFEST}")
    xml = MANIFEST.read_text(encoding="utf-8")
    to_add = [
        f'    <uses-permission android:name="{perm}" />'
        for perm in PERMISSIONS
        if perm not in xml
    ]
    if to_add:
        insert_block = "\n".join(to_add) + "\n"
        new_xml, count = re.subn(r"(<manifest[^>]*>\s*)", r"\1" + insert_block, xml, count=1)
        if count == 0:
            raise RuntimeError("Could not find <manifest> tag in AndroidManifest.xml")
        MANIFEST.write_text(new_xml, encoding="utf-8")
        print("Patched AndroidManifest.xml with:", [p.split(".")[-1] for p in PERMISSIONS])


def copy_icons() -> None:
    if not ICON_SRC.exists():
        print("Icon source folder missing, keeping default Capacitor icons.")
        return
    copied = 0
    for folder, size in DENSITY_MAP.items():
        src = ICON_SRC / f"icon-{size}.png"
        dst_dir = RES_DIR / folder
        if src.exists() and dst_dir.exists():
            for target_name in ("ic_launcher.png", "ic_launcher_round.png"):
                shutil.copy2(src, dst_dir / target_name)
            copied += 1
    if copied > 0:
        anydpi = RES_DIR / "mipmap-anydpi-v26"
        if anydpi.exists():
            for xml_file in anydpi.glob("ic_launcher*.xml"):
                xml_file.unlink()
    print(f"Copied icons to {copied} mipmap folders.")


def patch_colors() -> None:
    colors_xml = RES_DIR / "values" / "colors.xml"
    if colors_xml.exists():
        txt = colors_xml.read_text(encoding="utf-8")
        txt = re.sub(r'(<color name="colorPrimaryDark">).*?(</color>)', r"\1#4338ca\2", txt)
        txt = re.sub(r'(<color name="colorPrimary">).*?(</color>)', r"\1#4f46e5\2", txt)
        colors_xml.write_text(txt, encoding="utf-8")
        print("Patched colors.xml to CEODORA v3.3 Indigo theme.")


if __name__ == "__main__":
    patch_manifest()
    copy_icons()
    patch_colors()
