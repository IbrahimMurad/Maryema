"""The prototype's drawn hijabi figure, as SVG files the catalog can store.

A port of the design's Figure component: one figure in a 120×300 box, five
silhouettes (tunic, khimar, abaya, dress, isdal) recoloured per product.
"""

from __future__ import annotations

from dataclasses import dataclass

CANVAS = "#F7EBD3"  # the photo background behind every figure in the design
OUTLINE = "#453F3D"

# Hijab outline and its shaded half, by how far it falls: 112 (hijab),
# 150 (khimar) or 200 (isdal).
_HOODS = {
    112: (
        "M60 14C42 14 34 28 34 44C34 58 38 66 36 76C33 88 28 98 26 112C40 120 80 120"
        " 94 112C92 98 87 88 84 76C82 66 86 58 86 44C86 28 78 14 60 14Z",
        "M60 14C78 14 86 28 86 44C86 58 82 66 84 76C87 88 92 98 94 112C84 117 72 118"
        " 60 118Z",
    ),
    150: (
        "M60 14C42 14 34 28 34 44C34 58 38 66 36 76C31 96 25 120 22 150C40 160 80 160"
        " 98 150C95 120 89 96 84 76C82 66 86 58 86 44C86 28 78 14 60 14Z",
        "M60 14C78 14 86 28 86 44C86 58 82 66 84 76C89 96 95 120 98 150C86 156 72 157"
        " 60 157Z",
    ),
    200: (
        "M60 14C42 14 34 28 34 44C34 58 38 66 36 76C30 110 22 160 18 200C40 212 80 212"
        " 102 200C98 160 90 110 84 76C82 66 86 58 86 44C86 28 78 14 60 14Z",
        "M60 14C78 14 86 28 86 44C86 58 82 66 84 76C90 110 98 160 102 200C88 208 72 209"
        " 60 209Z",
    ),
}


def shade(hex_color: str, k: float) -> str:
    """Darken (k < 1) a #RRGGBB colour."""
    n = int(hex_color[1:], 16)
    channels = ((n >> 16) & 255, (n >> 8) & 255, n & 255)
    return "#" + "".join(f"{max(0, min(255, round(c * k))):02x}" for c in channels)


@dataclass(frozen=True)
class Look:
    kind: str  # tunic | khimar | abaya | dress | isdal
    hijab: str
    outfit: str
    skin: str = "#D9AE8E"
    trim: str = "#D08478"


def _body(look: Look) -> str:
    os_, skin, trim = shade(look.outfit, 0.74), look.skin, look.trim
    if look.kind in {"abaya", "dress", "isdal"}:
        seam = f'<path d="M60 112V290" stroke="{trim}" stroke-width="1.6"/>'
        belt = (
            f'<path d="M33 150C50 156 70 156 87 150" stroke="{trim}"'
            ' stroke-width="3" fill="none"/>'
        )
        return (
            f'<path d="M38 100C26 128 20 160 22 196L38 198C40 166 42 136 48 112Z"'
            f' fill="{os_}"/>'
            f'<path d="M82 100C94 128 100 160 98 196L82 198C80 166 78 136 72 112Z"'
            f' fill="{os_}"/>'
            f'<ellipse cx="30" cy="201" rx="5" ry="6" fill="{skin}"/>'
            f'<ellipse cx="90" cy="201" rx="5" ry="6" fill="{skin}"/>'
            '<path d="M40 96C34 120 32 150 30 180L20 286C44 292 76 292 100 286L90 180'
            f'C88 150 86 120 80 96Z" fill="{look.outfit}"/>'
            '<path d="M60 96H80C86 120 88 150 90 180L100 286C88 289 74 291 60 291Z"'
            f' fill="{os_}" opacity=".35" stroke="none"/>'
            f'<path d="M48 170L42 284M72 170L78 284" stroke="{os_}" stroke-width="1.2"'
            ' fill="none"/>'
            + (seam if look.kind == "abaya" else "")
            + (belt if look.kind == "dress" else "")
        )
    pants = shade(look.outfit, 0.55)
    return (
        f'<path d="M40 100C30 130 28 160 30 190L41 191C42 162 44 134 50 112Z"'
        f' fill="{os_}"/>'
        f'<path d="M80 100C90 130 92 160 90 190L79 191C78 162 76 134 70 112Z"'
        f' fill="{os_}"/>'
        f'<ellipse cx="35" cy="195" rx="5" ry="6" fill="{skin}"/>'
        f'<ellipse cx="85" cy="195" rx="5" ry="6" fill="{skin}"/>'
        '<path d="M36 196L30 286L57 288L60 216L63 288L90 286L84 196Z"'
        f' fill="{pants}"/>'
        '<path d="M40 96C34 120 32 150 31 176L29 204C46 209 74 209 91 204L89 176'
        f'C88 150 86 120 80 96Z" fill="{look.outfit}"/>'
        '<path d="M60 96H80C86 120 88 150 89 176L91 204C81 207 70 208 60 208Z"'
        f' fill="{os_}" opacity=".35" stroke="none"/>'
    )


def figure(look: Look) -> str:
    """The figure's shapes, for a 0 0 120 300 viewBox."""
    hs = shade(look.hijab, 0.78)
    outer, half = _HOODS[
        200 if look.kind == "isdal" else 150 if look.kind == "khimar" else 112
    ]
    return (
        f'<g stroke="{OUTLINE}" stroke-width="2.2" stroke-linejoin="round">'
        '<ellipse cx="60" cy="292" rx="42" ry="5" fill="#000000" opacity=".1"'
        ' stroke="none"/>'
        + _body(look)
        + '<ellipse cx="50" cy="290" rx="7" ry="3" fill="#2A2224"/>'
        '<ellipse cx="70" cy="290" rx="7" ry="3" fill="#2A2224"/>'
        f'<path d="{outer}" fill="{look.hijab}"/>'
        f'<path d="{half}" fill="{hs}" opacity=".35" stroke="none"/>'
        f'<ellipse cx="60" cy="48" rx="12.5" ry="16" fill="{look.skin}"/>'
        f'<path d="M47.5 42C50 32 70 32 72.5 42" stroke="{hs}" stroke-width="3"'
        ' fill="none"/>'
        f'<path d="M46 64C52 74 68 74 74 64" stroke="{hs}" stroke-width="1.5"'
        ' fill="none"/>'
        f'<circle cx="71" cy="68" r="2.2" fill="{look.trim}" stroke="none"/>'
        "</g>"
    )


def _document(width: int, height: int, body: str) -> str:
    return (
        '<svg xmlns="http://www.w3.org/2000/svg"'
        f' width="{width}" height="{height}" viewBox="0 0 {width} {height}">'
        f'<rect width="{width}" height="{height}" fill="{CANVAS}"/>{body}</svg>'
    )


def portrait(look: Look, *, width: int = 540, height: int = 600, top: int = 34) -> str:
    """Head to toe, standing on the bottom edge: the main product photo."""
    return _document(
        width,
        height,
        f'<svg y="{top}" width="{width}" height="{height - top}" viewBox="0 0 120 300"'
        f' preserveAspectRatio="xMidYMax meet">{figure(look)}</svg>',
    )


def close_up(
    look: Look,
    view: str = "20 4 80 120",
    *,
    width: int = 540,
    height: int = 600,
    top: int = 34,
) -> str:
    """Cropped to `view` (in figure units) and filling the frame."""
    return _document(
        width,
        height,
        f'<svg y="{top}" width="{width}" height="{height - top}" viewBox="{view}"'
        f' preserveAspectRatio="xMidYMin slice">{figure(look)}</svg>',
    )


def swatch(hex_color: str, *, width: int = 540, height: int = 600) -> str:
    """The fabric up close: the colour with a soft diagonal weave."""
    pattern = (
        '<defs><pattern id="w" width="17" height="17" patternUnits="userSpaceOnUse"'
        ' patternTransform="rotate(45)"><rect width="8.5" height="17"'
        ' fill="#FFFFFF" opacity=".10"/></pattern></defs>'
    )
    return _document(
        width,
        height,
        f'{pattern}<rect width="{width}" height="{height}" fill="{hex_color}"/>'
        f'<rect width="{width}" height="{height}" fill="url(#w)"/>',
    )
