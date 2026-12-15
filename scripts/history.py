"""Daily OHLC history for the price chart, run by .github/workflows/refresh.yml.
Fetches 10 years of daily candles per company from Yahoo Finance's chart API
(split and bonus adjusted, not dividend adjusted) and writes src/ohlc.js with:
  d  daily candles, last ~1 year (6M and 1Y views)
  w  weekly candles, last 5 years (3Y and 5Y views)
  m  monthly candles, last 10 years (10Y view)
A company whose fetch fails keeps its previous series, so a bad day never blanks the chart.
Run: python scripts/history.py"""
import datetime, json, pathlib, re, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'src' / 'ohlc.js'
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      'Accept': 'application/json'}
KEEP = {'d': 262, 'w': 262, 'm': 121}


def tickers():
    rows = (ROOT / 'src' / 'raw' / 'upd.txt').read_text(encoding='utf-8').splitlines()
    return [r.split('|')[0] for r in rows if r.strip()]


def fetch(t):
    """NSE series first; if it is short (Yahoo sometimes truncates one), try the BSE series and keep the longer."""
    rows = fetch_sym(t + '.NS')
    if len(rows) < 1000:
        try:
            alt = fetch_sym(t + '.BO')
            if len(alt) > len(rows) + 60 and alt[-1][0] >= rows[-1][0]:
                print(t, 'using BSE series', len(alt), 'days instead of', len(rows))
                rows = alt
        except Exception as e:
            print(t, 'BSE fallback failed', e)
    return rows


def fetch_sym(sym):
    sym = urllib.request.quote(sym)
    err = None
    for host in ('query1', 'query2', 'query1'):
        url = f'https://{host}.finance.yahoo.com/v8/finance/chart/{sym}?range=10y&interval=1d&includeAdjustedClose=false&events=split'
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                j = json.load(r)
            res = j['chart']['result'][0]
            q = res['indicators']['quote'][0]
            out = []
            for ts, o, h, l, c in zip(res['timestamp'], q['open'], q['high'], q['low'], q['close']):
                if None in (o, h, l, c) or c <= 0:
                    continue
                day = datetime.datetime.fromtimestamp(ts, IST).date()
                h, l = max(h, o, c), min(l, o, c)
                if out and out[-1][0] == day:  # Yahoo sometimes repeats the live bar
                    out[-1] = (day, o, h, l, c)
                else:
                    out.append((day, o, h, l, c))
            if len(out) < 20:
                raise ValueError(f'only {len(out)} rows')
            return out
        except Exception as e:
            err = e
            time.sleep(4)
    raise err


def bucket(rows, key):
    out = []
    for day, o, h, l, c in rows:
        k = key(day)
        if out and out[-1][0] == k:
            _, d0, o0, h0, l0, _ = out[-1]
            out[-1] = (k, d0, o0, max(h0, h), min(l0, l), c)
        else:
            out.append((k, day, o, h, l, c))
    return [(d0, o, h, l, c) for _, d0, o, h, l, c in out]


def rnd(v):
    p = 2 if v < 100 else 1 if v < 1000 else 0
    v = round(v, p)
    return int(v) if p == 0 or v == int(v) else v


def pack(rows, n):
    rows = rows[-n:]
    days = [(r[0] - datetime.date(1970, 1, 1)).days for r in rows]
    return {'s': days[0], 't': [b - a for a, b in zip(days, days[1:])],
            'v': [rnd(x) for r in rows for x in r[1:]]}


def load_old():
    if not OUT.exists():
        return {}
    m = re.search(r'const OHLC=(\{.*\});', OUT.read_text(encoding='utf-8'), re.S)
    return json.loads(m.group(1)) if m else {}


def main():
    data, ok, asof = load_old(), 0, None
    for t in tickers():
        try:
            rows = fetch(t)
        except Exception as e:
            print('fail', t, e)
            continue
        data[t] = {'d': pack(rows, KEEP['d']),
                   'w': pack(bucket(rows, lambda d: d.isocalendar()[:2]), KEEP['w']),
                   'm': pack(bucket(rows, lambda d: (d.year, d.month)), KEEP['m'])}
        asof = max(asof or rows[-1][0], rows[-1][0])
        ok += 1
        print(t, len(rows), 'days, last', rows[-1])
        time.sleep(1)
    if not ok:
        print('no history fetched; keeping', OUT.name)
        return
    js = 'const OHLC=' + json.dumps(data, separators=(',', ':')) + ';\n'
    OUT.write_text(js, encoding='utf-8')
    print(f'history updated for {ok}/{len(tickers())}, {len(js)//1024} KB, last bar {asof}')


if __name__ == '__main__':
    main()
