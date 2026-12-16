#!/usr/bin/env python3
"""Keeps the site's daily figures current without rebuilding it: Spotify play counts and the members' YouTube videos.

Run by GitHub Actions (.github/workflows/refresh.yml) and by hand. It patches the data inlined in the published pages
(lookbook/index.html, lookbook-sale/index.html). The listening page carries its curated catalogue in CX_VIDEOS.
data/videos.json retains the sale page's original feed. Both pages use data/streams.json.

  python3 tools/refresh.py            sentinels first (two tracks); every counter only if Spotify has moved
  python3 tools/refresh.py --full     every counter
  python3 tools/refresh.py --offline  no network: apply data/*.json to the pages (after a local build)

Rules: a play count never goes down and is never replaced by "no counter"; a channel that cannot be read keeps its
videos; the ranking and each producer's ten placements are recomputed exactly as the build does (most streamed first,
ties keep their order, one line per song).
"""
import datetime, json, os, re, subprocess, sys, tempfile, unicodedata, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ['lookbook/index.html', 'lookbook-sale/index.html']
STREAMS, VIDEOS = os.path.join(ROOT, 'data', 'streams.json'), os.path.join(ROOT, 'data', 'videos.json')
SENTINELS = ['1dJyDz9gfFZs7gmddwHz9h', '0ENO8Pu1riZdUdYEErLA8z']   # Birthday Song, scars
N_VIDEOS = 8
PER_KIND = 20
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
ARGS = set(sys.argv[1:])
log = lambda *a: print(*a, flush=True)

# ---------- the data inlined in a page: `const NAME = {...};` on one line, written by build.py's dump() ----------
dump = lambda o: json.dumps(o, separators=(',', ':'), ensure_ascii=False).replace('</', '<\\/').replace('ANTI-WORLD', 'ANTIWORLD')


def inline(html, name):
    m = re.search(r'^const %s = (.*);$' % name, html, re.M)
    if not m:
        sys.exit('no inline %s in the page' % name)
    return m, json.loads(m.group(1))


def put(html, name, obj):
    m, _ = inline(html, name)
    return html[:m.start(1)] + dump(obj) + html[m.end(1):]


def load(path, default):
    try:
        return json.load(open(path))
    except FileNotFoundError:
        return default


def save(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(obj, open(path, 'w'), ensure_ascii=False, indent=1)
    open(path, 'a').write('\n')


# ---------- Spotify ----------
def read_counts(ids):
    """{id: int | None} for the pages that could be read (None = no counter shown), by headless Chrome."""
    if not ids:
        return {}
    out = os.path.join(tempfile.mkdtemp(prefix='aw-refresh-'), 'counts.json')
    r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'streams.mjs'), out] + list(ids), capture_output=True, text=True, timeout=1500)
    tail = [l for l in r.stdout.strip().split('\n') if l][-2:]
    log('  spotify:', ' | '.join(tail)[:300])
    if r.returncode != 0 or not os.path.exists(out):
        log('  spotify: reader failed', (r.stderr or '')[-300:])
        return {}
    return json.load(open(out))['counts']


def merged(known, new):
    """Counts only go up: a lower figure, or "no counter" for a track that had one, is a bad read and is ignored."""
    out, up = dict(known), 0
    for i, n in new.items():
        k = out.get(i)
        if n is None or (k is not None and n < k):
            continue
        if k is not None and k > 10000 and n > k * 20:
            log('  ignored an absurd jump for', i, k, '->', n)
            continue
        if n != k:
            up += 1
        out[i] = n
    return out, up


norm = lambda s: unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().casefold().strip()


def profile(name, old, tracks):
    """A producer's placements: his credited tracks, most streamed first, one line per song, ten at most."""
    by_url = {p['url']: p for p in old}
    seen, out = set(), []
    for t in tracks:
        if name not in (t.get('credits') or []):
            continue
        k = (norm(t['title']), norm(t['artists']))
        if k in seen:
            continue
        seen.add(k)
        if t['url'] in by_url:
            e = dict(by_url[t['url']])
            e['streams'] = t.get('streams')
            e['with'] = [c for c in t['credits'] if c != name]
        else:
            e = {'title': t['title'], 'artists': t['artists'], 'streams': t.get('streams'), 'cover': t['cover'], 'url': t['url'], 'with': [c for c in t['credits'] if c != name]}
        out.append(e)
        if len(out) == 10:
            break
    return out


def apply_counts(html, counts):
    _, pl = inline(html, 'PL')
    tr = pl['tracks']
    order = {t['id']: k for k, t in enumerate(tr)}
    for t in tr:
        v = counts.get(t['id'])
        if v is not None and (t.get('streams') is None or v > t['streams']):
            t['streams'] = v
    tr.sort(key=lambda t: (-(t.get('streams') or 0), order[t['id']]))
    for k, t in enumerate(tr):
        t['rank'] = k + 1
    html = put(html, 'PL', pl)
    _, mb = inline(html, 'MB')
    for n, m in mb['members'].items():
        m['placements'] = profile(n, m['placements'], tr)
    return put(html, 'MB', mb)


# ---------- YouTube ----------
def yt(url, method='GET', follow=True):
    req = urllib.request.Request(url, method=method, headers={'User-Agent': UA, 'Accept-Language': 'en-US', 'Cookie': 'SOCS=CAI'})
    if follow:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read().decode('utf-8', 'replace')

    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k):
            return None
    try:
        with urllib.request.build_opener(NoRedirect).open(req, timeout=30) as r:
            return r.status, ''
    except urllib.error.HTTPError as e:
        return e.code, ''


def lockups(o, out):
    if isinstance(o, dict):
        if 'lockupViewModel' in o:
            v = o['lockupViewModel']
            t = v.get('metadata', {}).get('lockupMetadataViewModel', {}).get('title', {}).get('content')
            if v.get('contentId') and t:
                out.append((v['contentId'], t))
            return
        if 'videoRenderer' in o:
            v = o['videoRenderer']
            t = ''.join(run.get('text', '') for run in v.get('title', {}).get('runs', []))
            if v.get('videoId') and t:
                out.append((v['videoId'], t))
            return
        for x in o.values():
            lockups(x, out)
    elif isinstance(o, list):
        for x in o:
            lockups(x, out)


def channel_videos(ch, prev, curated=()):
    """The latest N videos of the channel's Videos tab (no Shorts); the RSS feed is the fallback and gives the dates."""
    feed = []
    try:
        x = yt('https://www.youtube.com/feeds/videos.xml?channel_id=' + ch['id'])[1] if ch.get('id') else ''
        for e in re.findall(r'<entry>(.*?)</entry>', x, re.S):
            i, t, d = re.search(r'<yt:videoId>([^<]+)', e), re.search(r'<title>([^<]*)', e), re.search(r'<published>(\d{4}-\d\d-\d\d)', e)
            if i and t and d:
                feed.append((i.group(1), t.group(1).replace('&amp;', '&').replace('&quot;', '"').replace('&#39;', "'").replace('&lt;', '<').replace('&gt;', '>'), d.group(1)))
    except Exception as e:
        log('  youtube: no feed for', ch['handle'], str(e)[:80])
    dates = {v['id']: v['d'] for v in curated}
    dates.update({i: d for i, _, d in feed})
    dates.update({v['id']: v['published'] for v in prev if v['id'] not in dates})
    tab = []
    try:
        h = yt('https://www.youtube.com/%s/videos' % ch['handle'])[1]
        m = re.search(r'var ytInitialData = (\{.*?\});</script>', h)
        if m:
            lockups(json.loads(m.group(1)), tab)
    except Exception as e:
        log('  youtube: no Videos tab for', ch['handle'], str(e)[:80])
    limit = PER_KIND if curated and ch['by'] != 'NRGY' else N_VIDEOS
    tab = list(dict(tab).items())[:limit]
    if not tab:   # the feed lists Shorts too: /shorts/<id> answers 200 for a Short and redirects for a video
        for i, t, _ in feed:
            try:
                if yt('https://www.youtube.com/shorts/' + i, 'HEAD', follow=False)[0] in (301, 302, 303, 307, 308):
                    tab.append((i, t))
            except Exception:
                pass
            if len(tab) == limit:
                break
        if tab:
            log('  youtube:', ch['handle'], 'read from its feed')
    out = []
    for i, t in tab:
        if not re.fullmatch(r'[A-Za-z0-9_-]{11}', i):
            continue
        d = dates.get(i)
        if not d:
            try:
                w = yt('https://www.youtube.com/watch?v=' + i)[1]
                m = re.search(r'"(?:publishDate|uploadDate)":"(\d{4}-\d\d-\d\d)', w) or re.search(r'itemprop="datePublished" content="(\d{4}-\d\d-\d\d)', w)
                d = m.group(1) if m else None
            except Exception:
                d = None
        if not d:
            continue
        out.append({'id': i, 'title': t, 'published': d, 'by': ch['by'], 'thumb': 'https://i.ytimg.com/vi/%s/hqdefault.jpg' % i, 'url': 'https://www.youtube.com/watch?v=' + i})
    if len(out) < min(N_VIDEOS, 3) and len(prev) >= len(out):
        log('  youtube:', ch['handle'], 'unreadable (%d videos), kept as it was' % len(out))
        return prev
    return out


def content_title(title):
    """Classify a new upload and shorten its title following the curated catalogue."""
    t = re.sub(r'\[[^]]*\]|‡|!+(?=[\s(]|$)', '', title).strip()
    beat = re.search(r'\btype beats?\b', t, re.I)
    if beat and not re.match(r'\W*how\b', t, re.I):
        name = re.search(r"""["“‘']{1,2}(.+?)["”’']{1,2}(?=\s|$|\))""", t[beat.end():])
        return 'beat', name[1].strip() if name else t
    if not re.search(r'\bhow\b|tutorial|\bmaking\b|remake|cook ?up', t, re.I):
        return None, None
    t = re.split(r'[|(]', t)[0].strip()
    song = re.match(r'^how\s+(.+?)\s+by\s.+was made', t, re.I)
    if song:
        return 'tuto', song[1].strip(' "“”‘’')
    artist = re.search(r'\bfor (.+)$', t, re.I) or re.match(r'how to make (?:hard |crazy |insane )*(.+)$', t, re.I)
    if artist:
        return 'tuto', 'How to ' + re.sub(r'\s+(?:like|from scratch)\b.*$|\s+type beats?$', '', artist[1], flags=re.I)
    making = re.match(r'^making .+? beats?\b', t, re.I)
    return 'tuto', making[0] if making else t or title


def merge_content(catalogue, uploads):
    """Roll the catalogue forward without losing older tutorials, local crops or manual titles."""
    videos = {v['id']: v for v in catalogue['videos']}
    for v in uploads:
        if v['id'] in videos:
            continue
        kind, name = content_title(v['title'])
        if kind:
            videos[v['id']] = dict(id=v['id'], by=v['by'], t=v['title'], d=v['published'],
                                   k=kind, n=name, w=480, h=270, sq=False, remote=True)
    out = []
    for ch in catalogue['channels']:
        by = ch['by']
        recent = sorted((v for v in videos.values() if v['by'] == by), key=lambda v: v['d'], reverse=True)
        if by == 'NRGY':
            out.extend(recent[:2])
        else:
            for kind in ('beat', 'tuto'):
                out.extend([v for v in recent if v['k'] == kind][:PER_KIND])
    return dict(catalogue, videos=out)


def apply_videos(html, vd, uploads=()):
    if re.search(r'^const CX_VIDEOS = ', html, re.M):
        _, catalogue = inline(html, 'CX_VIDEOS')
        updated = merge_content(catalogue, uploads)
        return put(html, 'CX_VIDEOS', updated) if updated != catalogue else html
    return put(html, 'CT', {'channels': [{k: c[k] for k in ('by', 'name', 'url')} for c in vd['channels']], 'videos': vd['videos']})


# ---------- run ----------
def main():
    pages = {p: open(os.path.join(ROOT, p)).read() for p in PAGES}
    before = dict(pages)
    first = pages[PAGES[0]]
    _, pl = inline(first, 'PL')
    ids = [t['id'] for t in pl['tracks']]
    st = load(STREAMS, {'counts': {}})
    known, _ = merged(st['counts'], {t['id']: t.get('streams') for t in pl['tracks']})
    known, _ = merged(known, {t['id']: t.get('streams') for p in PAGES[1:] for t in inline(pages[p], 'PL')[1]['tracks']})
    offline = '--offline' in ARGS
    full = '--full' in ARGS or os.environ.get('REFRESH_FULL') in ('1', 'true') or not os.path.exists(STREAMS)
    # Spotify moves its counters late in the evening, Paris time (seen on 1-3 Dec 2026: after 21:30, after 22:30, not
    # yet at 20:00). The sentinels catch that moment; once a night, at the first run after 3 in the morning in Paris
    # (02:00 UTC), every counter is read again whatever they say, for what was missed or updated late. Whatever started
    # the run (GitHub's schedule or the clock): the day of the last such read is kept in data/streams.json.
    utc = datetime.datetime.utcnow()
    today = utc.strftime('%Y-%m-%d')
    nightly = not offline and utc.hour in (2, 3) and st.get('fullOn') != today
    full = full or nightly

    ups = 0
    read_all = False
    if not offline and '--no-streams' not in ARGS:
        sent = [i for i in SENTINELS if i in ids]
        got = read_counts(sent)
        moved = [i for i in sent if got.get(i) is not None and got[i] != known.get(i)]
        if not got:
            log('spotify: the sentinels could not be read')
        if full or moved:
            log('spotify: reading every counter (%s)' % ('asked' if full else 'the sentinels moved'))
            rest = read_counts([i for i in ids if i not in got])
            got.update(rest)
            if len(got) < len(ids) * .7:
                log('spotify: only %d of %d pages read' % (len(got), len(ids)))
            else:
                read_all = True
        else:
            log('spotify: unchanged')
        known, ups = merged(known, got)
    counts = {i: known.get(i) for i in ids}
    full_on = today if (nightly and read_all) else st.get('fullOn')
    if counts != st.get('counts') or full_on != st.get('fullOn'):
        save(STREAMS, {'checkedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ') if ups else st.get('checkedAt'), 'fullOn': full_on, 'counts': counts})
    log('spotify: %d counters went up' % ups)

    vd = load(VIDEOS, None)
    if vd is None:
        sys.exit('data/videos.json is missing (channels and their videos)')
    uploads = []
    if not offline and '--no-videos' not in ARGS:
        new = []
        channels = {c['by']: c for c in vd['channels']}
        curated = []
        if re.search(r'^const CX_VIDEOS = ', first, re.M):
            curated = inline(first, 'CX_VIDEOS')[1]['videos']
            channels.setdefault('REN', {'by': 'REN', 'handle': '@spaceboyren'})
        for by, ch in channels.items():
            recent = channel_videos(ch, [v for v in vd['videos'] if v['by'] == by], [v for v in curated if v['by'] == by])
            uploads.extend(recent)
            if ch in vd['channels']:
                new.extend(recent[:N_VIDEOS])
        seen = {v['id'] for v in vd['videos'] + curated}
        fresh = [v['id'] for v in uploads if v['id'] not in seen]
        log('youtube: %d new videos %s' % (len(fresh), ' '.join(fresh)))
        vd = {'channels': vd['channels'], 'videos': new}
    if vd != load(VIDEOS, None):
        save(VIDEOS, vd)

    for p in PAGES:
        pages[p] = apply_videos(apply_counts(pages[p], counts), vd, uploads)
        # the page must still be what it was, with other figures: same tracks, a script that compiles
        a, b = inline(before[p], 'PL')[1]['tracks'], inline(pages[p], 'PL')[1]['tracks']
        assert sorted(t['id'] for t in a) == sorted(t['id'] for t in b) and [t['rank'] for t in b] == list(range(1, len(b) + 1)), 'tracks changed in ' + p
        assert all(len(m['placements']) <= 10 for m in inline(pages[p], 'MB')[1]['members'].values())
        js = re.search(r'<script>([\s\S]*?)</script>', pages[p]).group(1)
        chk = subprocess.run(['node', '-e', 'new Function(require("fs").readFileSync(0,"utf8"))'], input=js, capture_output=True, text=True)
        if chk.returncode != 0:
            sys.exit('the patched script of %s does not compile: %s' % (p, chk.stderr[-300:]))
    changed = [p for p in PAGES if pages[p] != before[p]]
    for p in changed:
        open(os.path.join(ROOT, p), 'w').write(pages[p])
    log('pages changed: %s' % (', '.join(changed) or 'none'))


if __name__ == '__main__':
    main()
