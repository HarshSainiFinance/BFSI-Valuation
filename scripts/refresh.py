"""End-of-day refresh, run by .github/workflows/refresh.yml.
Reads each company's latest price, day change and price date from Screener.in,
and the NSE daily index file, then rewrites src/raw/upd.txt and src/raw/idx.txt.
Anything that fails to parse keeps its previous value, so a bad day never blanks the page."""
import csv, datetime, io, pathlib, re, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'src' / 'raw'
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
NOW = datetime.datetime.now(IST)
UA = {'User-Agent': 'Mozilla/5.0 (compatible; bfsi-valuation-refresh/1.0)', 'Accept-Language': 'en-IN,en;q=0.9'}
STANDALONE = {'HDFCBANK','ICICIBANK','KOTAKBANK','AXISBANK','INDUSINDBK','YESBANK','IDFCFIRSTB','FEDERALBNK','BANDHANBNK','RBLBANK',
              'SBIN','BANKBARODA','PNB','CANBK','UNIONBANK','INDIANB','BANKINDIA','MAHABANK','LICI','SBILIFE','HDFCLIFE','ICICIPRULI'}

def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            err = e; time.sleep(3 * (i + 1))
    raise err

def parse_screener(html):
    """Return (price, change_pct or None, date_label or None)."""
    m = re.search(r'Current Price.*?<span class="number">([\d,\.]+)</span>', html, re.S)
    if not m:
        return None
    price = float(m.group(1).replace(',', ''))
    head = html[:html.find('Current Price')]
    ch = None
    c = re.search(r'class="[^"]*\b(up|down)\b[^"]*"[^>]*>\s*(-?[\d\.]+)\s*%', head)
    if c:
        ch = float(c.group(2)) * (-1 if c.group(1) == 'down' and float(c.group(2)) > 0 else 1)
    text = re.sub(r'<[^>]+>', ' ', head)
    text = re.sub(r'\s+', ' ', text)
    label = None
    d = re.search(r'(\d{1,2} [A-Z][a-z]{2})\s*-?\s*close price', text)
    if d:
        label = f'close, {d.group(1)} {NOW.year}'
    else:
        d = re.search(r'(\d{1,2} [A-Z][a-z]{2})\s*,?\s*(\d{1,2}:\d{2})\s*([ap])\.?m\.?', text)
        if d:
            label = f'{d.group(1)} {NOW.year}, {d.group(2)} {d.group(3)}m'
    return price, ch, label

def refresh_prices():
    p = RAW / 'upd.txt'
    rows = [l.rstrip('\n').split('|') for l in p.read_text(encoding='utf-8').splitlines() if l.strip()]
    ok = 0
    for row in rows:
        t = row[0]
        url = f'https://www.screener.in/company/{t}/' + ('' if t in STANDALONE else 'consolidated/')
        try:
            r = parse_screener(get(url))
        except Exception as e:
            print('fail', t, e); r = None
        if r:
            price, ch, label = r
            row[1] = f'{price:g}'
            row[2] = 'null' if ch is None else f'{ch:g}'
            if label:
                row[3] = label
            ok += 1
            print(t, row[1:])
        time.sleep(1.5)
    p.write_text(''.join('|'.join(r) + '\n' for r in rows), encoding='utf-8')
    return ok, len(rows)

NAMES = {'Nifty 50': 'Nifty 50', 'Nifty Bank': 'Nifty Bank', 'Nifty PSU Bank': 'Nifty PSU Bank', 'Nifty Private Bank': 'Nifty Private Bank',
         'Nifty Financial Services': 'Nifty Financial Services', 'Nifty Financial Services Ex-Bank': 'Nifty Fin Services Ex-Bank',
         'Nifty Capital Markets': 'Nifty Capital Markets', 'Nifty Insurance': 'Nifty Insurance'}

def refresh_indices():
    d = NOW.strftime('%d%m%Y')
    try:
        txt = get(f'https://nsearchives.nseindia.com/content/indices/ind_close_all_{d}.csv')
    except Exception as e:
        print('index file not available', e); return False
    out = {}
    for r in csv.DictReader(io.StringIO(txt)):
        r = {k.strip(): (v or '').strip() for k, v in r.items()}
        n = r.get('Index Name', '')
        key = next((k for k in NAMES if k.lower() == n.lower()), None)
        if not key:
            continue
        try:
            f = lambda k: float(r.get(k, '') or 'nan')
            out[key] = [NAMES[key], f('Closing Index Value'), f('Points Change'), f('Change(%)'), f('P/E'), f('P/B')]
        except ValueError:
            pass
    if len(out) < 4:
        print('index file parsed too few rows'); return False
    lines = [f'DATE={NOW.day} {NOW.strftime("%b %Y")} close (NSE)']
    for k in NAMES:
        if k in out:
            lines.append('|'.join(str(x) for x in out[k]))
    (RAW / 'idx.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    # delivery % is only valid for the old date; clear it
    (RAW / 'day.txt').write_text(lines[0].replace(' close (NSE)', ' (NSE bhavcopy)') + '\n', encoding='utf-8')
    return True

if __name__ == '__main__':
    ok, n = refresh_prices()
    print(f'prices updated for {ok}/{n}')
    print('indices updated' if refresh_indices() else 'indices unchanged')
