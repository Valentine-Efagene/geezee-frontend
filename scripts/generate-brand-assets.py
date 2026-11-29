#!/usr/bin/env python3
"""Regenerates favicon / icon / OG assets from public/logo.png."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
APP = ROOT / "app"
LOGO_PATH = PUBLIC / "logo.png"

BG_LIGHT = (250, 248, 245, 255)
BG_DARK = (28, 25, 23, 255)


def load_logo() -> Image.Image:
    return Image.open(LOGO_PATH).convert("RGBA")


def fit_logo(logo: Image.Image, max_side: int) -> Image.Image:
    w, h = logo.size
    scale = min(max_side / w, max_side / h, 1.0)
    if scale < 1.0:
        logo = logo.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
    return logo


def composite_square(size: int, bg: tuple[int, int, int, int], invert: bool) -> Image.Image:
    padding = max(2, int(size * 0.14))
    inner = size - padding * 2
    logo = fit_logo(load_logo(), inner)
    if invert:
        r, g, b, a = logo.split()
        white = Image.new("RGBA", logo.size, (255, 255, 255, 255))
        white.putalpha(a)
        logo = white

    canvas = Image.new("RGBA", (size, size), bg)
    x = (size - logo.width) // 2
    y = (size - logo.height) // 2
    canvas.paste(logo, (x, y), logo)
    return canvas


def save_png(img: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, format="PNG", optimize=True)


def save_favicon(light_32: Image.Image, light_16: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    light_32.save(path, format="ICO", sizes=[(32, 32), (16, 16)], append_images=[light_16])


def save_og() -> None:
    w, h = 1200, 630
    canvas = Image.new("RGB", (w, h), BG_LIGHT[:3])
    logo = fit_logo(load_logo(), 520)
    x = (w - logo.width) // 2
    y = (h - logo.height) // 2
    canvas.paste(logo, (x, y), logo)
    canvas.save(PUBLIC / "og-image.jpg", format="JPEG", quality=88, optimize=True)


def main() -> None:
    light_32 = composite_square(32, BG_LIGHT, invert=False)
    dark_32 = composite_square(32, BG_DARK, invert=True)
    light_16 = composite_square(16, BG_LIGHT, invert=False)
    apple = composite_square(180, BG_LIGHT, invert=False)
    icon_512 = composite_square(512, BG_LIGHT, invert=False)

    save_png(light_32, PUBLIC / "icon-light.png")
    save_png(dark_32, PUBLIC / "icon-dark.png")
    save_png(apple, PUBLIC / "apple-touch-icon.png")
    save_png(icon_512, PUBLIC / "icon.png")
    save_favicon(light_32, light_16, PUBLIC / "favicon.ico")
    save_favicon(light_32, light_16, APP / "favicon.ico")
    save_png(light_32, APP / "icon.png")
    save_og()
    print("Brand assets written to public/ and app/")


if __name__ == "__main__":
    main()