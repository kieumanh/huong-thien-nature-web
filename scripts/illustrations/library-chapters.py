"""Draw the five bilingual diagrams used in the library chapters."""

from html import escape
from pathlib import Path


ART = Path(__file__).resolve().parents[2] / 'public' / 'media' / 'illustrations'
INK = '#34453a'
MOSS = '#49664b'
PLUM = '#604b74'
GOLD = '#b77a33'
PAPER = '#fbf2df'


def label(x, y, value, size=43, color=INK, serif=False):
    family = 'Georgia,serif' if serif else 'system-ui,sans-serif'
    return (f'<text x="{x}" y="{y}" text-anchor="middle" fill="{color}" font-size="{size}" '
            f'font-family="{family}" font-weight="600">{escape(value)}</text>')


def frame(title, body):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800" role="img">'
        f'<title>{escape(title)}</title>'
        '<defs>'
        '<linearGradient id="paper" x2="1" y2="1"><stop stop-color="#fff5dd"/><stop offset="1" stop-color="#e8dfed"/></linearGradient>'
        '<radialGradient id="halo"><stop stop-color="#f5d692" stop-opacity=".76"/><stop offset="1" stop-color="#f5d692" stop-opacity="0"/></radialGradient>'
        '</defs>'
        '<style>'
        '.glow{opacity:.65;transform-box:fill-box;transform-origin:center;animation:glow 1.35s ease-in-out both;animation-delay:var(--delay,0s)}'
        '@keyframes glow{0%,100%{opacity:.65;transform:scale(.88)}45%{opacity:1;transform:scale(1.13)}}'
        '.flow{stroke-dasharray:13 10;animation:flow 2.7s ease-out both}'
        '@keyframes flow{from{stroke-dashoffset:46}to{stroke-dashoffset:0}}'
        '@media(prefers-reduced-motion:reduce){.glow,.flow{animation:none}}'
        '</style>'
        '<rect width="1200" height="800" rx="36" fill="url(#paper)"/>'
        '<path d="M0 660Q290 605 573 712T1200 652V800H0Z" fill="#d3dcc1" opacity=".65"/>'
        '<path d="M0 746Q298 667 635 751T1200 708V800H0Z" fill="#bdc8ae" opacity=".43"/>'
        f'{label(600, 116, title, 55, INK, serif=True)}'
        f'{body}</svg>\n'
    )


def outline(path, color=MOSS, width=10):
    return (f'<path d="{path}" fill="none" stroke="{color}" stroke-width="{width}" '
            'stroke-linecap="round" stroke-linejoin="round"/>')


def glow(x, y, size, delay):
    return f'<circle cx="{x}" cy="{y}" r="{size}" fill="url(#halo)" class="glow" style="--delay:{delay}s"/>'


def triptych(labels, motifs, colors):
    cards = []
    for i, (caption, motif, color) in enumerate(zip(labels, motifs, colors)):
        x = 80 + 356 * i
        cards.append(
            f'<g transform="translate({x} 191)">'
            f'<rect width="327" height="441" rx="28" fill="{PAPER}" stroke="{color}" stroke-opacity=".38" stroke-width="3"/>'
            f'{glow(164, 200, 134, .66*i)}'
            f'<g transform="translate(83 117)">{motif}</g>'
            f'<circle cx="164" cy="335" r="24" fill="{color}"/>'
            f'{label(164, 346, str(i+1), 29, "#fff8e9")}'
            f'{label(164, 408, caption, 38)}'
            '</g>'
        )
    return ''.join(cards)


def walk(labels):
    feet = 'M28 101q33 5 60-53q8-16 32-12q18 3 19 21q0 13-11 23l-37 49q-13 16-39 16H24q-16 0-16-17q1-19 20-27Z'
    three = (
        outline(feet) + outline('M4 154h152', GOLD, 6),
        '<g transform="translate(8 -28) rotate(-19 80 100)">' + outline(feet, PLUM) + '</g>'
        + outline('M42 160V128m-14 13 14-14 14 14', GOLD, 7),
        outline(feet) + outline('M15 156h144m-50-44q12 3 21 19', GOLD, 6),
    )
    return triptych(labels, three, (MOSS, PLUM, MOSS))


def feeling(labels):
    shapes = (
        outline('M10 16h123q13 0 13 13v69q0 13-13 13H75l-28 25v-25H23q-15 0-15-14V31q0-15 15-15Zm27 33h79M37 76h58', PLUM, 7),
        outline('M7 79h28l18-30 22 62 19-78 19 46h35', MOSS, 8),
        outline('M33 25h62l42 41-57 63-52-46V32q0-7 5-7Zm25 28h1', PLUM, 8),
        outline('M37 130V61L78 26l42 35v69H37Zm23 0V95h37v35m-67 0h104', MOSS, 7),
    )
    result = []
    for i, (caption, shape) in enumerate(zip(labels, shapes)):
        x, y = 86 + (i % 2) * 530, 170 + (i // 2) * 232
        result.append(
            f'<g transform="translate({x} {y})">'
            f'<rect width="498" height="201" rx="30" fill="{PAPER}" stroke="#917aa3" stroke-opacity=".44" stroke-width="3"/>'
            f'{glow(109, 101, 88, .6*i)}'
            f'<g transform="translate(51 45) scale(.75)">{shape}</g>'
            f'{label(334, 81, str(i+1), 31, PLUM)}'
            f'{label(334, 133, caption, 38)}'
            '</g>'
        )
    return ''.join(result)


def listen(labels):
    ear = outline('M49 113c0-20-18-27-18-54 0-29 20-48 49-48s49 19 49 45c0 18-6 29-20 40-17 13-24 19-25 34-1 14-12 23-22 18-10-5-13-12-13-35Z', MOSS, 7)
    speech = outline('M11 34q0-17 17-17h93q18 0 18 18v62q0 18-18 18H75l-33 28v-28H28q-17 0-17-18Z', PLUM, 8)
    two_lines = outline('M38 53h71m-71 27h54', PLUM, 7)
    check = outline('M147 79a68 68 0 1 0-136 0 68 68 0 1 0 136 0M44 80l23 22 46-47', MOSS, 8)
    return triptych(labels, (ear, speech + two_lines, check), (MOSS, PLUM, MOSS))


def phone(labels):
    case = outline('M45 6h65q17 0 17 17v122q0 17-17 17H45q-17 0-17-17V23q0-17 17-17Zm20 137h24', PLUM, 8)
    pause = outline('M65 55v50m28-50v50', MOSS, 10)
    intent = outline('M48 69h58m-58 21h41m-41 21h28', MOSS, 7)
    action = outline('M55 86l17 17 28-36', MOSS, 9)
    return triptych(labels, (case+pause, case+intent, case+action), (PLUM, MOSS, PLUM))


def landscape(labels):
    sun = (
        glow(266, 285, 143, 0)
        + '<circle cx="266" cy="286" r="46" fill="#d39b46"/>'
        + outline('M266 212v-22m0 192v-22M192 286h-22m192 0h-22M215 235l-15-15m132 132-15-15m0-102 15-15M200 352l15-15', GOLD, 7)
        + '<path d="M176 480q90-128 228 0Z" fill="#cbb77e"/><path d="M238 480q122-102 217 0Z" fill="#7b9b6d"/>'
    )
    wind = (
        glow(599, 327, 117, .72)
        + outline('M522 452v-87q1-43 59-60m-54 65q-20-50-74-43m122 125v-62q14-30 48-43m-37 42q-10-25-35-36', MOSS, 7)
        + '<path d="M460 267h157q39 0 39-31m-143 70h164" class="flow" fill="none" stroke="#655782" stroke-width="7" stroke-linecap="round"/>'
        + '<path d="m643 294 38 12-38 12Z" fill="#655782"/>'
    )
    water = (
        glow(947, 362, 121, 1.42)
        + '<path d="M806 374q57-31 118 14t113 27q43-20 66 19l-17 58H803Z" fill="#aca183"/>'
        + '<path d="M827 379q57-10 110 33t125 13l23 26q-75 43-146 14t-119-32Z" fill="#779bb3"/>'
        + '<path d="M836 406q53 0 94 28t129 8" class="flow" fill="none" stroke="#f4f4e6" stroke-width="6" stroke-linecap="round"/>'
        + outline('m954 246-22 35q-13 26 22 26t22-26Z', '#587488', 6)
    )
    ground = '<rect x="104" y="172" width="992" height="449" rx="40" fill="#fcf6e6" stroke="#988c71" stroke-width="3"/>'
    return ground + sun + wind + water + ''.join(label(x, 565, value, 39) for x, value in zip((266, 600, 933), labels))


DIAGRAMS = (
    ('walking-attention', walk,
     ('Theo dấu một bước chân', ('Chạm đất', 'Nhấc chân', 'Đặt chân')),
     ('Following one step', ('Contact', 'Lift', 'Placement'))),
    ('naming-the-feeling', feeling,
     ('Nhìn lại điều đang xảy ra', ('Sự việc', 'Dấu hiệu', 'Từ gọi tạm', 'Điều mình cần')),
     ('Noticing what is happening', ('Event', 'Sign', 'Tentative name', 'What I need'))),
    ('listen-reflect-check', listen,
     ('Ba bước trong một lượt nghe', ('Nghe hết', 'Nhắc lại', 'Hỏi cho rõ')),
     ('Three steps for one turn', ('Listen fully', 'Reflect', 'Check'))),
    ('pause-before-the-phone', phone,
     ('Một nhịp trước khi mở máy', ('Dừng một nhịp', 'Gọi tên việc', 'Làm một việc')),
     ('A pause before unlocking', ('Pause', 'Name the task', 'Do one task'))),
    ('observing-a-garden', landscape,
     ('Một góc vườn qua ba dấu hiệu', ('Vệt nắng', 'Hướng gió', 'Đường nước')),
     ('Three signs in one garden corner', ('Sunlight', 'Wind direction', 'Water path'))),
)

for name, composition, vi, en in DIAGRAMS:
    for suffix, (title, labels) in (('', vi), ('.en', en)):
        (ART / f'{name}{suffix}.svg').write_text(frame(title, composition(labels)), encoding='utf-8')
