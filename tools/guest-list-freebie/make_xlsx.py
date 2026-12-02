"""Builds the free wedding guest list spreadsheet (downloads/The-Satin-Seal-Guest-List.xlsx).

Run:  python3 tools/guest-list-freebie/make_xlsx.py
Works in Excel, Google Sheets (File > Import or open from Drive) and Numbers.
No personal data: every row is blank apart from one clearly fictional example.
"""
import os
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.formatting.rule import FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter as L

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'downloads', 'The-Satin-Seal-Guest-List.xlsx')
PLUM, PLUM2, IVORY, GOLD, BLUSH, MAUVE = '3A1D2A', '4D2939', 'F7F1EA', 'C39B55', 'EFDCDC', 'A67C86'
ROWS = 300            # guest rows
EVENTS = 4            # event slots
FIRST = 6             # first guest row on the Guest list sheet

serif = lambda size, bold=False, color=PLUM, italic=False: Font(name='Georgia', size=size, bold=bold, color=color, italic=italic)
sans = lambda size=10, bold=False, color=PLUM: Font(name='Arial', size=size, bold=bold, color=color)
fill = lambda c: PatternFill('solid', start_color=c, end_color=c)
thin = Side(style='thin', color='E3D5C8')
box = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical='top')
centre = Alignment(horizontal='center', vertical='center', wrap_text=True)

wb = Workbook()

# ---------------------------------------------------------------- Start here
st = wb.active
st.title = 'Start here'
st.sheet_view.showGridLines = False
st.column_dimensions['A'].width = 3
st.column_dimensions['B'].width = 95
for r in range(1, 40):
    for c in 'ABC':
        st[f'{c}{r}'].fill = fill(IVORY)
st['B2'] = 'THE SATIN SEAL'
st['B2'].font = sans(9, True, GOLD)
st['B3'] = 'Your wedding guest list'
st['B3'].font = serif(26, True)
st['B4'] = 'One list for every event: who’s invited to what, who’s coming, numbers for the caterer and who still needs a thank-you.'
st['B4'].font = serif(13, italic=True, color=PLUM2)
st['B4'].alignment = wrap
st.row_dimensions[4].height = 36
steps = [
    ('How to use it', None),
    ('1.  Events tab: type the name, date, venue and capacity of each event (up to four, for example Mehndi, Nikah, Walima, or Ceremony, Reception, Evening party). Their names appear across the whole list.', 1),
    ('2.  Guest list tab: one row per household or guest. Add how many adults and children, then choose Yes or No under “Invited” for each event.', 1),
    ('3.  As replies arrive, set each event’s RSVP to Coming, Not coming or Waiting. Rows turn green or rose so you can see gaps at a glance.', 1),
    ('4.  Summary tab: counts update themselves. Use them for the caterer, the venue and the seating plan. Nothing to type there.', 1),
    ('5.  Extra columns for dietary needs, table number, gifts and thank-you notes, so the same list sees you through after the day.', 1),
    ('Tips', None),
    ('•  Fill in the grey example row, then delete it (or just overwrite it).', 1),
    ('•  Using Google Sheets? Upload this file to Google Drive and open it with Google Sheets so you and your partner can edit it together.', 1),
    ('•  Set an RSVP deadline two or three weeks before the caterer needs final numbers.', 1),
    ('•  Keep the list private. It holds your guests’ phone numbers and dietary needs.', 1),
    ('Want the replies to fill themselves in?', None),
    ('Our digital invitations have one-tap RSVPs and a private guest list that updates itself.', 1),
    ('See them at thesatinseal.co.uk', 1),
]
r = 6
for text, body in steps:
    c = st[f'B{r}']
    c.value = text
    if body:
        c.font = sans(10.5)
        c.alignment = wrap
        st.row_dimensions[r].height = 30
    else:
        r += 1
        c = st[f'B{r}']
        c.value = text
        st[f'B{r-1}'].value = None
        c.font = serif(15, True)
    r += 1
st[f'B{r-1}'].hyperlink = 'https://thesatinseal.co.uk/?utm_source=guest-list'
st[f'B{r+1}'] = 'Free to use for your own events. © The Satin Seal, Bolton, UK · thesatinseal.co.uk'
st[f'B{r+1}'].font = sans(8.5, color=MAUVE)

# ---------------------------------------------------------------- Events
ev = wb.create_sheet('Events')
ev.sheet_view.showGridLines = False
heads = ['Event', 'Date', 'Start time', 'Venue', 'Capacity (people)', 'RSVP by']
widths = [30, 14, 11, 38, 17, 14]
ev['A1'] = 'Your events'
ev['A1'].font = serif(20, True)
ev['A2'] = 'Rename the events to suit you. Leave a row blank if you have fewer events.'
ev['A2'].font = sans(9.5, color=MAUVE)
for i, (h, w) in enumerate(zip(heads, widths), 1):
    c = ev.cell(row=4, column=i, value=h)
    c.font = sans(10, True, IVORY); c.fill = fill(PLUM); c.alignment = centre; c.border = box
    ev.column_dimensions[L(i)].width = w
ev.row_dimensions[4].height = 26
defaults = ['Mehndi / henna night', 'Ceremony (Nikah, church, civil…)', 'Reception / Walima', 'Evening party']
for k in range(EVENTS):
    row = 5 + k
    ev.row_dimensions[row].height = 24
    for i in range(1, len(heads) + 1):
        c = ev.cell(row=row, column=i)
        c.border = box; c.font = sans(10.5); c.alignment = Alignment(vertical='center')
        c.fill = fill('FFFFFF')
    ev.cell(row=row, column=1, value=defaults[k])
    ev.cell(row=row, column=2).number_format = 'ddd d mmm yyyy'
    ev.cell(row=row, column=3).number_format = 'h:mm'
    ev.cell(row=row, column=6).number_format = 'd mmm yyyy'
EVNAME = lambda k: f"Events!$A${5 + k}"

# ---------------------------------------------------------------- Guest list
gl = wb.create_sheet('Guest list')
cols = [
    ('Guest or household', 28), ('Side', 10), ('Group', 12), ('Phone', 15), ('Email', 24), ('Adults', 8), ('Children', 9),
]
ev_cols = []  # (invited col, rsvp col) per event
for k in range(EVENTS):
    ev_cols.append((len(cols) + 1, len(cols) + 2))
    cols += [(None, 9), (None, 12)]
tail = [('Dietary or access needs', 22), ('Table', 7), ('Gift received', 18), ('Thank-you sent', 11), ('Notes', 26)]
cols += tail
gl['A1'] = 'Guest list'
gl['A1'].font = serif(20, True)
gl['A2'] = 'One row per household or guest. Choose from the drop-downs; the Summary tab counts everything for you.'
gl['A2'].font = sans(9.5, color=MAUVE)
H1, H2 = FIRST - 2, FIRST - 1   # two header rows: event name, then Invited / RSVP
for i, (name, w) in enumerate(cols, 1):
    gl.column_dimensions[L(i)].width = w
    for hr in (H1, H2):
        c = gl.cell(row=hr, column=i)
        c.fill = fill(PLUM); c.font = sans(9.5, True, IVORY); c.alignment = centre; c.border = box
    if name:
        gl.cell(row=H1, column=i, value=name)
        gl.merge_cells(start_row=H1, start_column=i, end_row=H2, end_column=i)
for k, (ci, cr) in enumerate(ev_cols):
    shade = PLUM2 if k % 2 == 0 else PLUM
    gl.cell(row=H1, column=ci, value=f'={EVNAME(k)}&""')
    gl.merge_cells(start_row=H1, start_column=ci, end_row=H1, end_column=cr)
    gl.cell(row=H2, column=ci, value='Invited?')
    gl.cell(row=H2, column=cr, value='RSVP')
    for c in (ci, cr):
        for hr in (H1, H2):
            gl.cell(row=hr, column=c).fill = fill(shade)
    gl.cell(row=H1, column=ci).font = sans(9.5, True, GOLD)
gl.row_dimensions[H1].height = 30
gl.row_dimensions[H2].height = 18
gl.freeze_panes = gl.cell(row=FIRST, column=2)
last = FIRST + ROWS - 1
for row in range(FIRST, last + 1):
    for i in range(1, len(cols) + 1):
        c = gl.cell(row=row, column=i)
        c.border = box; c.font = sans(10)
        if i in (6, 7) or any(i in p for p in ev_cols) or cols[i - 1][0] in ('Side', 'Group', 'Table', 'Thank-you sent'):
            c.alignment = Alignment(horizontal='center')
    gl.cell(row=row, column=4).number_format = '@'   # keep leading 0 on phone numbers
# fictional example row
example = ['Example: The Rahman family (delete me)', 'Bride', 'Family', '', '', 2, 1]
for i, v in enumerate(example, 1):
    gl.cell(row=FIRST, column=i, value=v)
gl.cell(row=FIRST, column=ev_cols[0][0], value='Yes'); gl.cell(row=FIRST, column=ev_cols[0][1], value='Coming')
gl.cell(row=FIRST, column=ev_cols[1][0], value='Yes'); gl.cell(row=FIRST, column=ev_cols[1][1], value='Waiting')
gl.cell(row=FIRST, column=ev_cols[2][0], value='No')
gl.cell(row=FIRST, column=len(cols) - 4, value='1 vegetarian')
for i in range(1, len(cols) + 1):
    gl.cell(row=FIRST, column=i).font = Font(name='Arial', size=10, italic=True, color='8A7A80')

def dv(formula, ref, prompt=None):
    d = DataValidation(type='list', formula1=formula, allow_blank=True, showDropDown=False)
    d.error = 'Please pick from the list'; d.errorTitle = 'The Satin Seal'
    d.showErrorMessage = False   # allow your own wording too
    gl.add_data_validation(d); d.add(ref)

dv('"Bride,Groom,Both,Host"', f'B{FIRST}:B{last}')
dv('"Family,Friends,Work,Neighbours,Community,Other"', f'C{FIRST}:C{last}')
for ci, cr in ev_cols:
    dv('"Yes,No"', f'{L(ci)}{FIRST}:{L(ci)}{last}')
    dv('"Coming,Not coming,Waiting"', f'{L(cr)}{FIRST}:{L(cr)}{last}')
ty = len(cols) - 1
dv('"Yes,No"', f'{L(ty)}{FIRST}:{L(ty)}{last}')
num = DataValidation(type='whole', operator='between', formula1='0', formula2='50', allow_blank=True)
num.showErrorMessage = True; num.error = 'Enter a number of people'
gl.add_data_validation(num); num.add(f'F{FIRST}:G{last}')

for ci, cr in ev_cols:
    rng = f'{L(cr)}{FIRST}:{L(cr)}{last}'
    gl.conditional_formatting.add(rng, FormulaRule(formula=[f'{L(cr)}{FIRST}="Coming"'], fill=fill('DCEFD9'), font=Font(color='2F5D2A', bold=True)))
    gl.conditional_formatting.add(rng, FormulaRule(formula=[f'{L(cr)}{FIRST}="Not coming"'], fill=fill(BLUSH), font=Font(color='7A2E3A')))
    gl.conditional_formatting.add(rng, FormulaRule(formula=[f'{L(cr)}{FIRST}="Waiting"'], fill=fill('FBF1DC'), font=Font(color='7A5A1E')))
    # invited but no reply yet
    gl.conditional_formatting.add(rng, FormulaRule(formula=[f'AND({L(ci)}{FIRST}="Yes",{L(cr)}{FIRST}="")'], fill=fill('FBF1DC')))
    irng = f'{L(ci)}{FIRST}:{L(ci)}{last}'
    gl.conditional_formatting.add(irng, FormulaRule(formula=[f'{L(ci)}{FIRST}="No"'], font=Font(color='B5A8AD')))
gl.conditional_formatting.add(f'{L(ty)}{FIRST}:{L(ty)}{last}', FormulaRule(formula=[f'{L(ty)}{FIRST}="Yes"'], fill=fill('DCEFD9')))

gl.page_setup.orientation = 'landscape'
gl.page_setup.paperSize = gl.PAPERSIZE_A4
gl.page_setup.fitToWidth = 1; gl.page_setup.fitToHeight = 0
gl.sheet_properties.pageSetUpPr.fitToPage = True
gl.print_title_rows = f'{H1}:{H2}'
gl.auto_filter.ref = f'A{H2}:{L(len(cols))}{last}'

# ---------------------------------------------------------------- Summary
sm = wb.create_sheet('Summary')
sm.sheet_view.showGridLines = False
sm['A1'] = 'Summary'
sm['A1'].font = serif(20, True)
sm['A2'] = 'Everything here is worked out from the Guest list tab. “People” counts adults and children in each household.'
sm['A2'].font = sans(9.5, color=MAUVE)
G = "'Guest list'!"
rngc = lambda c: f"{G}${L(c)}${FIRST}:${L(c)}${last}"
AD, CH = rngc(6), rngc(7)
NAMES = rngc(1)
metrics = [
    ('Households invited', lambda ci, cr: f'=COUNTIFS({rngc(ci)},"Yes")'),
    ('People invited', lambda ci, cr: f'=SUMPRODUCT(({rngc(ci)}="Yes")*({AD}+{CH}))'),
    ('People coming', lambda ci, cr: f'=SUMPRODUCT(({rngc(cr)}="Coming")*({AD}+{CH}))'),
    ('   of whom adults', lambda ci, cr: f'=SUMPRODUCT(({rngc(cr)}="Coming")*{AD})'),
    ('   of whom children', lambda ci, cr: f'=SUMPRODUCT(({rngc(cr)}="Coming")*{CH})'),
    ('People not coming', lambda ci, cr: f'=SUMPRODUCT(({rngc(cr)}="Not coming")*({AD}+{CH}))'),
    ('Households yet to reply', lambda ci, cr: f'=COUNTIFS({rngc(ci)},"Yes",{rngc(cr)},"<>Coming",{rngc(cr)},"<>Not coming")'),
    ('Venue capacity', lambda ci, cr, k=None: None),
    ('Spaces left if everyone still to reply comes', None),
]
sm.column_dimensions['A'].width = 42
for k in range(EVENTS):
    sm.column_dimensions[L(2 + k)].width = 20
hr = 4
c = sm.cell(row=hr, column=1, value='')
c.fill = fill(PLUM)
for k in range(EVENTS):
    c = sm.cell(row=hr, column=2 + k, value=f'={EVNAME(k)}&""')
    c.font = sans(10, True, GOLD); c.fill = fill(PLUM if k % 2 else PLUM2); c.alignment = centre
sm.row_dimensions[hr].height = 34
for m, (label, fn) in enumerate(metrics):
    row = hr + 1 + m
    sm.row_dimensions[row].height = 22
    a = sm.cell(row=row, column=1, value=label)
    a.font = sans(10.5, label == 'People coming'); a.border = box; a.alignment = Alignment(vertical='center')
    for k, (ci, cr) in enumerate(ev_cols):
        col = 2 + k
        if label == 'Venue capacity':
            v = f'=IF(Events!$E${5 + k}="","",Events!$E${5 + k})'
        elif fn is None:
            cap = f'{L(col)}{hr + 8}'
            inv, notc = f'{L(col)}{hr + 2}', f'{L(col)}{hr + 6}'
            v = f'=IF({cap}="","",{cap}-({inv}-{notc}))'
        else:
            v = fn(ci, cr)
        c = sm.cell(row=row, column=col, value=v)
        c.border = box; c.alignment = centre
        c.font = serif(14, True) if label == 'People coming' else sans(10.5)
        if label == 'People coming':
            c.fill = fill('F3E9DC')
    if label == 'People coming':
        a.fill = fill('F3E9DC')
sm.conditional_formatting.add(f'B{hr + 9}:{L(1 + EVENTS)}{hr + 9}', FormulaRule(formula=[f'AND(ISNUMBER(B{hr + 9}),B{hr + 9}<0)'], font=Font(color='B0233A', bold=True), fill=fill(BLUSH)))

r0 = hr + len(metrics) + 3
sm.cell(row=r0, column=1, value='Across the whole list').font = serif(15, True)
totals = [
    ('Households on the list', f'=COUNTA({NAMES})'),
    ('People on the list', f'=SUM({AD})+SUM({CH})'),
    ("Bride’s side (households)", f'=COUNTIFS({rngc(2)},"Bride")'),
    ("Groom’s side (households)", f'=COUNTIFS({rngc(2)},"Groom")'),
    ('Both / host (households)', f'=COUNTIFS({rngc(2)},"Both")+COUNTIFS({rngc(2)},"Host")'),
    ('Households with dietary or access needs', f'=COUNTA({rngc(len(cols) - 4)})'),
    ('Gifts received', f'=COUNTA({rngc(len(cols) - 2)})'),
    ('Thank-you notes sent', f'=COUNTIFS({rngc(ty)},"Yes")'),
    ('Thank-you notes still to send', f'=MAX(0,COUNTA({rngc(len(cols) - 2)})-COUNTIFS({rngc(ty)},"Yes"))'),
]
for i, (label, f) in enumerate(totals):
    row = r0 + 1 + i
    a = sm.cell(row=row, column=1, value=label); a.font = sans(10.5); a.border = box
    b = sm.cell(row=row, column=2, value=f); b.font = sans(10.5, True); b.border = box; b.alignment = centre
sm.cell(row=r0 + len(totals) + 2, column=1, value='Tip: the example row counts until you delete it.').font = sans(9, color=MAUVE)

wb.move_sheet('Summary', offset=-1)  # Start here, Events, Summary, Guest list
wb.active = 0
for ws in wb.worksheets:
    ws.sheet_properties.tabColor = {'Start here': GOLD, 'Events': MAUVE, 'Summary': PLUM2, 'Guest list': PLUM}[ws.title]
for ws in (ev, sm, st):
    ws.page_setup.orientation = 'landscape'; ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True
wb.properties.title = 'Wedding guest list'
wb.properties.creator = 'The Satin Seal'
os.makedirs(os.path.dirname(OUT), exist_ok=True)
wb.save(OUT)
print('saved', os.path.abspath(OUT))
