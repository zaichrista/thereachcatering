"""Checks deploy-v2/ against deploy/: same words, links, images, metadata, scripts and form fields.
Run: python3 -I v2/verify.py"""
import glob, os, re, sys, collections
from html.parser import HTMLParser

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.words=[]; s.skip=0; s.items=collections.Counter()
    def handle_starttag(s, t, a):
        d = dict(a)
        if t in ('script', 'style', 'svg'): s.skip += 1
        for k in ('href', 'src', 'srcset', 'alt', 'name', 'id', 'value'):
            if k in d and not (t == 'section' and k == 'id'): s.items[(t, k, re.sub(r'\?v=\w+', '', d[k] or ''))] += 1
        if t in ('input', 'select', 'textarea', 'form', 'meta', 'video'):
            s.items[(t, 'all', str(sorted((k, v) for k, v in d.items() if not (d.get('name') == 'theme-color' and k == 'content'))))] += 1
    def handle_endtag(s, t):
        if t in ('script', 'style', 'svg'): s.skip -= 1
    def handle_data(s, d):
        if not s.skip: s.words += d.split()

def read(path):
    h = open(path, encoding='utf-8').read(); p = P(); p.feed(h)
    return h, p

# Expected differences: the old text wordmark is now the logo artwork.
MARK = collections.Counter('the REACH catering co.'.split())
bad = 0
for f in sorted(glob.glob('deploy/*.html')):
    n = os.path.basename(f); (h1, a), (h2, b) = read(f), read('deploy-v2/' + n)
    w1, w2 = collections.Counter(a.words), collections.Counter(b.words)
    if n != 'index.html': w1 -= MARK
    pills = collections.Counter()
    if n == 'menus.html':  # the pills repeat the six collection names
        for m in re.findall(r'<nav class="pills"[^>]*>(.*?)</nav>', h2, re.S):
            pills.update(re.sub(r'<[^>]+>', ' ', m).split())
    w2 -= pills
    lost, added = w1 - w2, w2 - w1
    scripts = lambda h: [re.sub(r'\?v=\w+', '', x) for x in re.findall(r'<script[\s\S]*?</script>', h)]
    head = lambda h: [x for x in re.findall(r'<title>.*?</title>|<link rel="(?:canonical|icon)"[^>]*>|https://use\.typekit[^"]*', h)]
    gone, new = a.items - b.items, b.items - a.items
    problems = []
    if lost: problems.append(f'words lost {dict(lost)}')
    if added: problems.append(f'words added {dict(added)}')
    if scripts(h1) != scripts(h2): problems.append('scripts differ')
    if head(h1) != head(h2): problems.append('head differs')
    # allowed: header logo link, the repeated header button, pill anchors and card ids
    gone = {k: v for k, v in gone.items() if not (k[1] == 'href' and k[2] == 'index.html')}
    new = {k: v for k, v in new.items() if not ((k[1] == 'href' and (k[2] == 'index.html' or (n == 'menus.html' and k[2].startswith('#the-')))) or (n == 'menus.html' and k[1] == 'id' and k[2].startswith('the-')))}
    if gone: problems.append(f'attributes lost {list(gone)[:6]}')
    if new: problems.append(f'attributes added {list(new)[:6]}')
    if problems: bad += 1; print(n, *problems, sep='\n  ')
print('pages checked:', len(glob.glob('deploy/*.html')), '| pages with differences:', bad)

def lum(h):
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
C = dict(burgundy='590C16', cherry='CD0C30', cream='F1F2E4', butter='F5E6A3', ink='211B19', sage='D6DDB0')
for fg, bg in [('ink','cream'),('ink','butter'),('cherry','cream'),('cherry','butter'),('cream','cherry'),('cream','burgundy'),('butter','burgundy'),('burgundy','butter'),('burgundy','cream'),('sage','burgundy')]:
    x, y = sorted([lum(C[fg]), lum(C[bg])], reverse=True)
    print(f'{fg} on {bg}: {(x + .05) / (y + .05):.2f}')
