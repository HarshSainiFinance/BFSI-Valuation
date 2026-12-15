"""Rebuild index.html from src/. Run: python scripts/build.py"""
import pathlib, subprocess, sys, datetime, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
S = ROOT / 'src'
subprocess.run([sys.executable, str(ROOT / 'scripts' / 'build_data3.py')], check=True, stdout=subprocess.DEVNULL)
head = (S / 'head3.html').read_text(encoding='utf-8')
body = (S / 'body3.html').read_text(encoding='utf-8')
today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).strftime('%-d %b %Y')
body = re.sub(r'Last updated [0-9]{1,2} \w{3} [0-9]{4}', 'Last updated ' + today, body)
parts = ['data1.js', 'data2.js', 'px.js', 'data3.js', 'surprise.js', 'concall.js', 'ohlc.js', 'app3.js']
js = ''.join((S / f).read_text(encoding='utf-8') for f in parts if (S / f).exists())
(ROOT / 'index.html').write_text(head + body + '<script>\n' + js + '</script></body></html>\n', encoding='utf-8')
print('built index.html', len(js), 'bytes of script')
