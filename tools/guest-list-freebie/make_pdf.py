"""Builds the printable guest list (downloads/The-Satin-Seal-Guest-List-Printable.pdf).

Run:  FONTS=/path/to/fonts python3 tools/guest-list-freebie/make_pdf.py
FONTS needs Corm-Medium.ttf, Corm-SemiBold.ttf, Inter-Regular.ttf, Inter-SemiBold.ttf
(static instances of Cormorant Garamond and Inter from github.com/google/fonts, made with
fontTools.varLib.instancer) and PinyonScript-Regular.ttf.
"""
import os
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

F = os.environ.get('FONTS', '.')
for name, file in [('Serif', 'Corm-Medium.ttf'), ('SerifB', 'Corm-SemiBold.ttf'), ('Sans', 'Inter-Regular.ttf'), ('SansB', 'Inter-SemiBold.ttf'), ('Script', 'PinyonScript-Regular.ttf')]:
    pdfmetrics.registerFont(TTFont(name, os.path.join(F, file)))

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'downloads', 'The-Satin-Seal-Guest-List-Printable.pdf')
PLUM, PLUM2, IVORY, GOLD, BLUSH, MAUVE, LINE = (HexColor(x) for x in ('#3a1d2a', '#4d2939', '#f7f1ea', '#c39b55', '#efdcdc', '#a67c86', '#e3d5c8'))
W, H = landscape(A4)
M = 36  # margin
GUEST_PAGES, ROWS = 4, 18

c = canvas.Canvas(OUT, pagesize=(W, H))
c.setTitle('Wedding guest list (printable)')
c.setAuthor('The Satin Seal')


def background():
    c.setFillColor(IVORY); c.rect(0, 0, W, H, stroke=0, fill=1)


def footer(n, total):
    c.setFont('Sans', 7.5); c.setFillColor(MAUVE)
    c.drawString(M, 20, 'The Satin Seal · thesatinseal.co.uk · free to use for your own events')
    c.drawRightString(W - M, 20, f'{n} / {total}')


def brand(y):
    c.setFillColor(PLUM)
    c.setFont('SansB', 7.5); c.drawString(M, y + 4, 'THE')
    c.setFont('Script', 20); c.drawString(M + 20, y, 'Satin Seal')


def box(x, y, s=8):
    c.setStrokeColor(PLUM); c.setLineWidth(0.6); c.rect(x, y, s, s, stroke=1, fill=0)


TOTAL = 2 + GUEST_PAGES

# ---------------------------------------------------------------- page 1: events
background()
brand(H - 58)
c.setFillColor(PLUM); c.setFont('SerifB', 40); c.drawString(M, H - 112, 'Our wedding guest list')
c.setFont('Serif', 15); c.setFillColor(PLUM2)
c.drawString(M, H - 136, 'Fill in your events here, then one row per household on the next pages.')
c.setStrokeColor(GOLD); c.setLineWidth(1); c.line(M, H - 150, M + 120, H - 150)

cw, ch, gap = (W - 2 * M - 3 * 14) / 4, 250, 14
y0 = H - 180 - ch
for k in range(4):
    x = M + k * (cw + gap)
    c.setFillColor(white); c.setStrokeColor(LINE); c.setLineWidth(0.8); c.roundRect(x, y0, cw, ch, 10, stroke=1, fill=1)
    c.setFillColor(PLUM2 if k % 2 == 0 else PLUM); c.roundRect(x, y0 + ch - 34, cw, 34, 10, stroke=0, fill=1)
    c.rect(x, y0 + ch - 34, cw, 12, stroke=0, fill=1)
    c.setFillColor(GOLD); c.setFont('SansB', 8); c.drawString(x + 12, y0 + ch - 22, f'EVENT {k + 1}')
    yy = y0 + ch - 62
    for label in ('Name', 'Date', 'Time', 'Venue', '', 'Capacity', 'RSVP by'):
        c.setFont('Sans', 8); c.setFillColor(MAUVE)
        if label: c.drawString(x + 12, yy + 3, label)
        c.setStrokeColor(LINE); c.line(x + 60, yy, x + cw - 12, yy)
        yy -= 27
c.setFont('Serif', 13); c.setFillColor(PLUM2)
c.drawString(M, y0 - 30, 'Tip: set the RSVP date two or three weeks before your caterer needs final numbers.')
c.setFont('Sans', 9); c.setFillColor(MAUVE)
c.drawString(M, y0 - 48, 'Prefer typing? The spreadsheet version does the counting for you and works in Excel, Google Sheets and Numbers.')
footer(1, TOTAL)
c.showPage()

# ---------------------------------------------------------------- guest pages
cols = [('Guest or household', 172), ('Side', 46), ('Adults', 40), ('Children', 46)]
EVW = 62
for k in range(4):
    cols.append((f'ev{k}', EVW))
cols += [('Dietary / access needs', 0), ('Table', 38), ('Thank-you', 46)]
fixed = sum(w for _, w in cols)
cols = [(n, w or (W - 2 * M - fixed)) for n, w in cols]
row_h = 22
for p in range(GUEST_PAGES):
    background()
    brand(H - 52)
    c.setFillColor(PLUM); c.setFont('SerifB', 22); c.drawRightString(W - M, H - 54, f'Guest list · page {p + 1}')
    top = H - 76
    hh = 40
    x = M
    for i, (n, w) in enumerate(cols):
        c.setFillColor(PLUM2 if n.startswith('ev') and int(n[2]) % 2 == 0 else PLUM)
        c.rect(x, top - hh, w, hh, stroke=0, fill=1)
        c.setFillColor(IVORY); c.setFont('SansB', 7.5)
        if n.startswith('ev'):
            c.setFillColor(GOLD); c.drawCentredString(x + w / 2, top - 14, f'EVENT {int(n[2]) + 1}')
            c.setFillColor(IVORY); c.setFont('Sans', 6.5)
            for j, t in enumerate(('asked', 'yes', 'no')): c.drawCentredString(x + 14 + j * 17, top - 33, t)
            c.setStrokeColor(MAUVE); c.setLineWidth(0.5); c.line(x + 8, top - 22, x + w - 8, top - 22)
        else:
            c.drawCentredString(x + w / 2, top - hh / 2 - 3, n)
        x += w
    y = top - hh
    for r in range(ROWS):
        y -= row_h
        c.setFillColor(white if r % 2 == 0 else HexColor('#fbf7f2')); c.rect(M, y, W - 2 * M, row_h, stroke=0, fill=1)
        c.setStrokeColor(LINE); c.setLineWidth(0.5); c.line(M, y, W - M, y)
        x = M
        for n, w in cols:
            c.setStrokeColor(LINE); c.setLineWidth(0.5)
            c.line(x, y, x, y + row_h)
            if n.startswith('ev'):
                for j in range(3):
                    box(x + 10 + j * 17, y + 7)
            if n == 'Thank-you':
                box(x + w / 2 - 4, y + 7)
            x += w
        c.setStrokeColor(LINE); c.line(x, y, x, y + row_h)
    c.setFont('Sans', 7.5); c.setFillColor(MAUVE)
    c.drawString(M, y - 14, 'Tick “asked” if a household is invited to that event, then “yes” if they’re coming or “no” if they can’t. Events 1 to 4 are the ones on page 1.')
    footer(p + 2, TOTAL)
    c.showPage()

# ---------------------------------------------------------------- tally page
background()
brand(H - 52)
c.setFillColor(PLUM); c.setFont('SerifB', 30); c.drawString(M, H - 96, 'Final numbers')
c.setFont('Serif', 14); c.setFillColor(PLUM2)
c.drawString(M, H - 118, 'Add up each event once replies are in. This is what your caterer and venue need.')
labels = ['Households invited', 'People coming (adults)', 'People coming (children)', 'Total coming', 'Not coming', 'Still to reply', 'Venue capacity', 'Spaces left', 'Dietary needs to tell the caterer']
lw = 190
cw = (W - 2 * M - lw) / 4
top = H - 150
c.setFillColor(PLUM); c.rect(M, top - 30, W - 2 * M, 30, stroke=0, fill=1)
for k in range(4):
    c.setFillColor(GOLD); c.setFont('SansB', 8); c.drawCentredString(M + lw + cw * k + cw / 2, top - 19, f'EVENT {k + 1}')
y = top - 30
for i, l in enumerate(labels):
    h = 58 if l.startswith('Dietary') else 30
    y -= h
    c.setFillColor(HexColor('#f3e9dc') if l == 'Total coming' else white); c.rect(M, y, W - 2 * M, h, stroke=0, fill=1)
    c.setStrokeColor(LINE); c.line(M, y, W - M, y); c.line(M, y + h, W - M, y + h)
    for k in range(5):
        c.line(M + (lw + cw * (k - 1) if k else 0), y, M + (lw + cw * (k - 1) if k else 0), y + h)
    c.line(W - M, y, W - M, y + h)
    c.setFillColor(PLUM); c.setFont('SansB' if l == 'Total coming' else 'Sans', 9.5); c.drawString(M + 10, y + h - 19, l)

c.setFillColor(PLUM); c.roundRect(M, 40, W - 2 * M, 60, 10, stroke=0, fill=1)
c.setFillColor(GOLD); c.setFont('SerifB', 17); c.drawString(M + 20, 74, 'Want the replies to count themselves?')
c.setFillColor(IVORY); c.setFont('Sans', 9.5)
c.drawString(M + 20, 55, 'Our digital invitations have one-tap RSVPs for each event and a private guest list that updates as guests reply.  thesatinseal.co.uk')
c.linkURL('https://thesatinseal.co.uk/?utm_source=guest-list-pdf', (M, 40, W - M, 100))
footer(TOTAL, TOTAL)
c.showPage()
c.save()
print('saved', os.path.abspath(OUT))
