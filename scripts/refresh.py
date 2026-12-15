"""End-of-day refresh, run by .github/workflows/refresh.yml.
Reads each company's latest price, day change and price date from Screener.in,
and the NSE daily index file, then rewrites src/raw/upd.txt and src/raw/idx.txt.
Anything that fails to parse keeps its previous value, so a bad day never blanks the page."""
import csv, datetime, io, pathlib, re, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / 'src' / 'raw'
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
NOW = datetime.datetime.now(IST)
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', 'Accept-Language': 'en-IN,en;q=0.9', 'Referer': 'https://www.nseindia.com/'}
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
    m = re.search(r'Current Price</span>.*?<span class="number">([\d,\.]+)</span>', html, re.S) or \
        re.search(r'Current Price.*?<span class="number">([\d,\.]+)</span>', html, re.S)
    if not m:
        return None
    price = float(m.group(1).replace(',', ''))
    cut = html.find('id="top-ratios"')
    head = html[:cut if cut > 0 else len(html)]
    text = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', head))
    ch = None
    # header reads like "₹ 1,124 -1.38%" or "₹ 868 1.60%"
    c = re.search(r'₹\s*' + re.escape(m.group(1)) + r'\s+([+-−]?\s*\d+(?:\.\d+)?)\s*%', text)
    if c:
        v = c.group(1).replace(' ', '').replace('−', '-')
        ch = float(v)
        # Screener sometimes shows the size only and signals direction with an "up"/"down" class
        d = re.search(r'class="[^"]*\b(up|down)\b[^"]*"[^>]*>\s*[+-]?\s*' + re.escape(c.group(1).strip().lstrip('+-−')) + r'\s*%', head)
        if d and d.group(1) == 'down' and ch > 0:
            ch = -ch
    label = None
    dd = re.search(r'(\d{1,2} [A-Z][a-z]{2})\s*-?\s*close price', text)
    if dd:
        label = f'close, {dd.group(1)} {NOW.year}'
    else:
        dd = re.search(r'(\d{1,2} [A-Z][a-z]{2})\s*,?\s*(\d{1,2}:\d{2})\s*([ap])\.?m\.?', text)
        if dd:
            label = f'{dd.group(1)} {NOW.year}, {dd.group(2)} {dd.group(3)}m'
    return price, ch, label

def close_label(label):
    """After the 3:30 PM IST close, a time-stamped price is that day's close: show
    "close, 15 Dec 2026" instead of "15 Dec 2026, 3:32 pm"."""
    m = re.match(r'(\d{1,2} [A-Z][a-z]{2} \d{4}), (\d{1,2}):(\d{2}) ([ap])m$', label)
    if not m:
        return label
    day = datetime.datetime.strptime(m.group(1), '%d %b %Y').date()
    h = int(m.group(2)) % 12 + (12 if m.group(4) == 'p' else 0)
    if day < NOW.date() or (h, int(m.group(3))) >= (15, 30) or (NOW.hour, NOW.minute) >= (15, 30):
        return f'close, {m.group(1)}'
    return label

def refresh_prices():
    """upd.txt columns: ticker | price | day change % | price-date label | previous close.
    The day change comes from Screener when it can be read; otherwise it is computed
    from the stored previous close, so the ticker always has a 1D move."""
    p = RAW / 'upd.txt'
    rows = [l.rstrip('\n').split('|') for l in p.read_text(encoding='utf-8').splitlines() if l.strip()]
    ok = 0
    for row in rows:
        while len(row) < 5:
            row.append('null')
        t, old_price, _, old_label, old_prev = row[:5]
        url = f'https://www.screener.in/company/{t}/' + ('' if t in STANDALONE else 'consolidated/')
        try:
            r = parse_screener(get(url))
        except Exception as e:
            print('fail', t, e); r = None
        if not r:
            time.sleep(1.5); continue
        price, ch, label = r
        label = close_label(label or f'{NOW.day} {NOW.strftime("%b %Y")}')
        new_session = label.split(',')[-1].strip() if label.startswith('close,') else label.split(',')[0].strip()
        old_session = old_label.split(',')[-1].strip() if old_label.startswith('close,') else old_label.split(',')[0].strip()
        # previous close: when the session date moves on, yesterday's stored close becomes the base
        prev = float(old_price) if (new_session != old_session and old_label.startswith('close,')) else (None if old_prev == 'null' else float(old_prev))
        if ch is None and prev:
            ch = round((price / prev - 1) * 100, 2)
        if prev is None and ch is not None:
            prev = price / (1 + ch / 100)
        row[1] = f'{price:g}'
        row[2] = 'null' if ch is None else f'{ch:g}'
        row[3] = label
        row[4] = 'null' if prev is None else f'{prev:.2f}'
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
