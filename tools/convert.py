"""Turn public-domain plain texts into Margin reader JSON: {chapters:[{t, p:[para | {h:heading}]}]}.
Usage: python -I convert.py <srcdir> <outdir> [book ids]
Sources in <srcdir>: Project Gutenberg plain texts pg<n>.txt (15877 Marcus Aurelius, 10661 Epictetus, 205 Walden,
20203 Franklin, 2944 Emerson, 16287 William James, 4094 Confucius, 11339 Aesop) and, for Seneca, Wikisource's
parsed pages of "Moral letters to Lucilius/Letter <n>" saved as seneca/<n>.json."""
import json, os, re, sys

SRC, OUT = sys.argv[1], sys.argv[2]


def body(n):
    t = open(os.path.join(SRC, f'pg{n}.txt'), encoding='utf-8-sig').read().replace('\r', '')
    L = t.split('\n')
    s = next(i for i, l in enumerate(L) if l.startswith('*** START'))
    e = next(i for i, l in enumerate(L) if l.startswith('*** END'))
    return L[s + 1:e]


def find(L, pat, start=0, nth=1):
    r = re.compile(pat)
    for i in range(start, len(L)):
        if r.match(L[i]):
            nth -= 1
            if nth == 0:
                return i
    raise ValueError(pat)


DROP = {'waldenpondmap', 'Next Volume'}  # image placeholders and navigation left in the source
NOTE = re.compile(r'\[(?:\d{1,3}|[A-Z]{1,2})\]')


def blocks(lines):
    """Split lines into paragraphs on blank lines, keeping raw lines."""
    out, cur = [], []
    for l in lines:
        if l.strip():
            cur.append(l)
        elif cur:
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return out


def clean(lines, notes=True):
    paras = []
    skip = False
    for b in blocks(lines):
        first = b[0].strip()
        text = ' '.join(x.strip() for x in b)
        # illustrations, transcriber notes (may span blocks until the closing bracket)
        if skip:
            if ']' in text: skip = False
            continue
        if first.startswith('[Illustration') or first.startswith("[Transcriber") or first.startswith('[Footnote'):
            if text.count('[') > text.count(']'): skip = True
            continue
        if notes and re.match(r'^\[(?:\d{1,3}|[A-Z]{1,2})\]', first):
            continue  # footnote body
        tb = next((k for k, x in enumerate(b) if x.lstrip()[:1] in '+|'), None)
        if tb is not None and all(x.lstrip()[:1] in '+|' for x in b[tb:]):
            if tb: paras.extend(clean(b[:tb], notes))
            paras.append({'pre': '\n'.join(x.rstrip() for x in b[tb:])})  # text-drawn table
            continue
        indented = all(x.startswith('  ') for x in b)
        short = all(len(x.strip()) < 60 for x in b)
        if len(b) > 1 and short and (indented or all(len(x) < 52 for x in b)):
            text = '\n'.join(x.strip() for x in b)  # verse: keep line breaks
        text = NOTE.sub('', text) if notes else text
        text = text.replace('_', '').replace('#', '')
        text = re.sub(r'[ \t]+', ' ', text).strip()
        if text and text not in DROP:
            paras.append(text)
    return paras


def title_case(s):
    small = {'a', 'an', 'and', 'the', 'of', 'in', 'on', 'to', 'for', 'at', 'by', 'or', 'as', 'with', 'from', 'what', 'his', 'her', 'its'}
    words = s.lower().split()
    out = []
    for i, w in enumerate(words):
        if i and w in small - {'what'}:
            out.append(w)
        else:
            out.append(w[:1].upper() + w[1:])
    s = ' '.join(out)
    return re.sub(r'(?<=[-’\'])([a-z])', lambda m: m.group(1) if m.group(0) in "'’" else m.group(1).upper(), s)


def sentence_case(s):
    s = s.strip().rstrip('.').lower()
    return s[:1].upper() + s[1:]


def split_at(L, idx, titles):
    chs = []
    for k, (i, t) in enumerate(zip(idx, titles)):
        end = idx[k + 1] if k + 1 < len(idx) else len(L)
        chs.append((t, L[i:end]))
    return chs


# ---------------- books ----------------

def meditations():
    L = body(15877)
    s = find(L, r'^THE THOUGHTS$', nth=2)
    e = find(L, r'^INDEXES\.$')
    L = L[s:e]
    nums = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
    idx = [find(L, rf'^{n}\.$') for n in nums]
    out = []
    for k, n in enumerate(nums):
        end = idx[k + 1] if k + 1 < 12 else len(L)
        p = clean(L[idx[k] + 1:end])
        if k == 0:
            p[0] = '1. ' + p[0]
        out.append({'t': f'Book {k + 1}', 'p': p})
    return out


def enchiridion():
    L = body(10661)
    s = find(L, r'^A SELECTION FROM THE DISCOURSES OF EPICTETUS\.$')
    e = find(L, r'^THE ENCHEIRIDION, OR MANUAL\.$')
    disc = L[s + 1:e]
    # each discourse begins with an upper-case title ending in ".—"
    out, cur, title = [], [], None
    for b in blocks(disc):
        text = ' '.join(x.strip() for x in b)
        m = re.match(r'^([A-Z][A-Z0-9 ,;:\'’()?!-]+?[.?!]?)—(.*)$', text)
        if m and m.group(1).upper() == m.group(1) and len(m.group(1)) > 8:
            if title: out.append({'t': title, 'p': clean(cur)})
            title = sentence_case(m.group(1)); cur = [m.group(2), '']
        else:
            cur += b + ['']
    out.append({'t': title, 'p': clean(cur)})
    ench = L[e + 1:]
    p = []
    for b in blocks(ench):
        first = b[0].strip()
        if re.match(r'^[IVXL]+\.$', first):
            p.append({'n': first}); continue
        p.extend(clean(b + ['']))
    # fold section numbers into their first paragraph
    merged, pend = [], None
    for x in p:
        if isinstance(x, dict): pend = x['n']; continue
        merged.append((pend.rstrip('.') + '. ' if pend else '') + x); pend = None
    return [{'t': 'The Enchiridion, or Manual', 'p': merged}] + out


def walden():
    L = body(205)
    names = ['Economy', 'Where I Lived, and What I Lived For', 'Reading', 'Sounds', 'Solitude', 'Visitors', 'The Bean-Field',
             'The Village', 'The Ponds', 'Baker Farm', 'Higher Laws', 'Brute Neighbors', 'House-Warming',
             'Former Inhabitants and Winter Visitors', 'Winter Animals', 'The Pond in Winter', 'Spring', 'Conclusion']
    idx = [find(L, '^' + re.escape(n) + '$', start=40) for n in names]
    e = find(L, r'^THE END$')
    out = []
    for k, n in enumerate(names):
        end = idx[k + 1] if k + 1 < len(names) else e
        out.append({'t': n, 'p': clean(L[idx[k] + 1:end])})
    return out


def franklin():
    L = body(20203)
    s = find(L, r'^AUTOBIOGRAPHY$', start=400)
    e = find(L, r'^APPENDIX$', start=s)
    L = L[s:e]
    # The daily timetable is a text-drawn table; rewrite it as plain lines with Franklin's own words.
    t0 = next(i for i, l in enumerate(L) if 'Rise, wash, and address' in l)
    t1 = next(i for i in range(t0, len(L)) if L[i].strip() == '{ 4}')
    table = ['The Morning. Question: What good shall I do this day?', '',
             '5 to 7: Rise, wash, and address Powerful Goodness! Contrive day\'s business, and take the resolution of the day; prosecute the present study, and breakfast.', '',
             '8 to 11: Work.', '',
             'Noon. 12 to 1: Read, or overlook my accounts, and dine.', '',
             '2 to 5: Work.', '',
             'Evening. Question: What good have I done to-day?', '',
             '6 to 9: Put things in their places. Supper. Music or diversion, or conversation. Examination of the day.', '',
             'Night. 10 to 4: Sleep.', '']
    L = L[:t0] + table + L[t1 + 1:]
    nums = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX']
    idx = [find(L, rf'^{n}$') for n in nums]
    out = []
    for k in range(len(nums)):
        end = idx[k + 1] if k + 1 < len(nums) else len(L)
        seg = L[idx[k] + 1:end]
        bl = blocks(seg)
        title = title_case(' '.join(x.strip() for x in bl[0]))
        rest_start = seg.index(bl[0][-1]) + 1
        p = clean(seg[rest_start:])
        out.append({'t': title, 'p': p})
    return out


def emerson():
    L = body(2944)
    names = ['HISTORY', 'SELF-RELIANCE', 'COMPENSATION', 'SPIRITUAL LAWS', 'LOVE', 'FRIENDSHIP', 'PRUDENCE', 'HEROISM',
             'THE OVER-SOUL', 'CIRCLES', 'INTELLECT', 'ART']
    nums = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
    idx = [find(L, rf'^{n}\.$', start=20) for n in nums]
    out = []
    for k, n in enumerate(names):
        end = idx[k + 1] if k + 1 < len(names) else len(L)
        seg = L[idx[k] + 1:end]
        # drop the repeated title lines; keep epigraph verse
        seg = [x for x in seg if x.strip() != n]
        out.append({'t': title_case(n), 'p': clean(seg)})
    return out


def talks():
    L = body(16287)
    s = find(L, r'^TALKS TO TEACHERS$', start=200)
    e = find(L, r'^THE END\.$')
    L = L[s + 1:e]
    heads = [i for i, l in enumerate(L) if re.match(r'^[IVX]+\. [A-Z][A-Z ,?\'-]+$', l.strip())]
    out = []
    part = 'Talks to teachers'
    for k, i in enumerate(heads):
        end = heads[k + 1] if k + 1 < len(heads) else len(L)
        seg = L[i + 1:end]
        t = re.sub(r'^[IVX]+\. ', '', L[i].strip())
        if any(x.strip() == '#TALKS TO STUDENTS#' for x in L[heads[k - 1]:i]) if k else False:
            part = 'Talks to students'
        seg = [x for x in seg if x.strip() != '#TALKS TO STUDENTS#']
        p = []
        for b in blocks(seg):
            txt = ' '.join(x.strip() for x in b)
            if re.match(r'^#[^#]+#$', txt):
                p.append({'h': sentence_case(txt.strip('#'))})
            else:
                p.extend(clean(b + ['']))
        out.append({'t': ('Students: ' if part == 'Talks to students' else '') + sentence_case(t), 'p': p})
    return out


def analects():
    L = body(4094)
    cjk = re.compile(r'[　-鿿＀-￯]')
    books = [i for i, l in enumerate(L) if re.match(r'^BOOK [IVXL]+\.', l)]
    out = []
    for k, i in enumerate(books):
        end = books[k + 1] if k + 1 < len(books) else len(L)
        seg = [l for l in L[i + 1:end] if l.strip() and not cjk.search(l)]
        text = ' '.join(l.strip() for l in seg)
        text = re.sub(r'\s+', ' ', text)
        parts = re.split(r'(?=\bCHAP(?:TER|\.) [IVXL]+\.)', text)
        p = []
        for x in parts:
            x = x.strip()
            if not x.startswith('CHAP'): continue
            x = re.sub(r'^CHAP(?:TER|\.) ([IVXL]+)\.\s*', lambda m: m.group(1) + '. ', x)
            x = x.replace('!--', '! ').replace(';--', '; ').replace(':--', ': ').replace(',--', ', ').replace('--', '—')
            # verse numbers inside a chapter: " 2. '" -> new paragraph
            parts2 = [y.strip() for y in re.split(r' (?=\d{1,2}\. [\'A-Z])', x)]
            if len(parts2) > 1 and re.fullmatch(r'[IVXL]+\.', parts2[0]):
                parts2 = [parts2[0] + ' ' + parts2[1]] + parts2[2:]
            p.extend(parts2)
        out.append({'t': f'Book {k + 1}', 'p': p})
    return out


def aesop():
    L = body(11339)
    s = find(L, r'^THE FOX AND THE GRAPES$', nth=3)
    e = len(L)
    L = L[s:e]
    heads = [i for i, l in enumerate(L) if re.match(r'^[A-Z][A-Z ,\'’-]+$', l.strip()) and len(l.strip()) > 3
             and (i == 0 or not L[i - 1].strip())]
    out = []
    for k, i in enumerate(heads):
        end = heads[k + 1] if k + 1 < len(heads) else len(L)
        p = clean(L[i + 1:end])
        if not p: continue
        out.append({'t': title_case(L[i].strip()), 'p': p})
    return out


def seneca():
    """Gummere's translation from Wikisource (one parsed page per letter in SRC/seneca/<n>.json)."""
    import html as H
    out = []
    for n in range(1, 125):
        f = os.path.join(SRC, 'seneca', f'{n}.json')
        try:
            page = json.load(open(f, encoding='utf-8'))['parse']['text']
        except (OSError, ValueError, KeyError):
            raise SystemExit(f'Seneca letter {n} is missing; download it first')
        m = re.search(r'class="header-section-text">(.*?)</div>', page)
        title = H.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip() if m else f'Letter {n}'
        title = re.sub(r'^Letter (\d+)\.\s*', r'\1. ', title)
        page = re.sub(r'<style.*?</style>', '', page, flags=re.S)
        page = re.sub(r'<sup[^>]*class="reference".*?</sup>', '', page, flags=re.S)
        page = page.split('<ol class="references"')[0]
        p = []
        for raw in re.findall(r'<p>(.*?)</p>', page, flags=re.S):
            t = H.unescape(re.sub(r'<br\s*/?>', '\n', raw))
            t = re.sub(r'<[^>]+>', '', t)
            t = re.sub(r'[ \t ]+', ' ', t).strip()
            t = re.sub(r'^(\d+)\.\s+', r'\1. ', t)
            if not t or t == 'THE EPISTLES OF SENECA' or re.fullmatch(r'[IVXLC]+\. [^a-z]+', t):
                continue
            p.append(t)
        out.append({'t': title[:1].upper() + title[1:], 'p': p})
    return out


BOOKS = {
    'meditations': (meditations, 'Translated by George Long (1862)'),
    'enchiridion': (enchiridion, 'Translated by George Long (1877)'),
    'walden': (walden, 'First published 1854'),
    'franklin': (franklin, 'First published 1791; edited by Frank Woodworth Pine (1916)'),
    'emerson-essays': (emerson, 'First published 1841'),
    'talks-teachers': (talks, 'First published 1899'),
    'analects': (analects, 'Translated by James Legge (1861)'),
    'aesop': (aesop, 'Translated by V. S. Vernon Jones (1912)'),
    'seneca-letters': (seneca, 'Translated by Richard M. Gummere (1917–1925)'),
}

os.makedirs(OUT, exist_ok=True)
only = set(sys.argv[3:])
for bid, (fn, ed) in BOOKS.items():
    if only and bid not in only: continue
    ch = fn()
    words = sum(len(x.split()) for c in ch for x in c['p'] if isinstance(x, str))
    data = {'id': bid, 'edition': ed, 'chapters': ch}
    path = os.path.join(OUT, bid + '.json')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{bid:16} chapters {len(ch):4}  words {words:7}  kb {os.path.getsize(path) // 1024}')
