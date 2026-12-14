import json,re,sys,os
import pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
R=str(ROOT/'src'/'raw')+'/'
META={
'BAJFINANCE':('nbfc','Bajaj Fin','Bajaj Finance',['bajaj finance','bajfin','bajaj fin']),
'SHRIRAMFIN':('nbfc','Shriram','Shriram Finance',['shriram','shriram finance','srtransfin']),
'CHOLAFIN':('nbfc','Chola','Cholamandalam Inv. & Fin.',['chola','cholamandalam']),
'MUTHOOTFIN':('nbfc','Muthoot','Muthoot Finance',['muthoot']),
'LTF':('nbfc','L&T Fin','L&T Finance',['l&t finance','ltfh','lt finance']),
'LICI':('ins','LIC','Life Insurance Corp. of India',['lic','life insurance corporation']),
'SBILIFE':('ins','SBI Life','SBI Life Insurance',['sbi life']),
'HDFCLIFE':('ins','HDFC Life','HDFC Life Insurance',['hdfc life']),
'ICICIPRULI':('ins','ICICI Pru','ICICI Prudential Life',['icici pru','icici prudential']),
'MFSL':('ins','Max Fin','Max Financial Services',['max financial','max life','axis max life']),
'HDFCAMC':('cap','HDFC AMC','HDFC Asset Management',['hdfc amc']),
'NAM-INDIA':('cap','Nippon AMC','Nippon Life India AM',['nippon','nam india','nam']),
'ANGELONE':('cap','Angel One','Angel One',['angel','angel broking']),
'MOTILALOFS':('cap','Motilal','Motilal Oswal Fin. Services',['motilal','mosl','motilal oswal']),
'360ONE':('cap','360 ONE','360 ONE WAM',['360 one','iifl wealth','360one']),
'BSE':('infra','BSE','BSE Ltd',['bse','bse ltd','bombay stock exchange']),
'MCX':('infra','MCX','Multi Commodity Exchange',['mcx','multi commodity']),
'CDSL':('infra','CDSL','Central Depository Services',['cdsl','central depository']),
'CAMS':('infra','CAMS','Computer Age Mgmt Services',['cams','computer age']),
'KFINTECH':('infra','KFin Tech','KFin Technologies',['kfin','kfintech','kfin technologies']),
}
def nums(s):
  out=[]
  for x in s.split(','):
    x=x.strip()
    out.append(None if x in('null','','n/a') else float(x))
  return out
def parse(t):
  d={}
  for line in open(R+t+'.txt'):
    if ':' not in line: continue
    k,v=line.split(':',1);d[k.strip()]=v.strip()
  top=dict(re.findall(r'(\w+)=([-\d.]+)',d['TOP']))
  top={k:float(v) for k,v in top.items()}
  g=lambda k:nums(d[k]) if d.get(k,'null')!='null' else None
  o={'mcap':top['mcap'],'price':top['price'],'pe':top['pe'],'bv':top['bv'],'dy':top['dy'],'roe':top['roe'],'roce':top['roce'],'hi':top['hi'],'lo':top['lo'],'fv':top['facevalue'],
     'about':d['ABOUT'],'date':d['DATE'],'note2':d.get('NOTE')}
  o['q']=None if g('QREV') is None else {'rev':g('QREV'),'op':g('QOP'),'np':g('QNP'),'eps':g('QEPS')}
  o['pl']={'rev':g('PLREV'),'op':g('PLOP'),'np':g('PLNP'),'eps':g('PLEPS'),'dpo':g('PLDPO')}
  o['bs']={'cols':[c.strip() for c in d['BSH'].split(',')],'eqc':g('BSEQ'),'res':g('BSRES'),'bor':g('BSBOR'),'tot':g('BSTOT')}
  if g('SHPRO') is None: o['sh']=None
  else:
    cols=[c.strip() for c in d['SHH'].split(',')] if 'SHH' in d else ["Dec 2024","Mar 2025","Jun 2025","Sep 2025","Dec 2025","Mar 2026","Jun 2026","Sep 2026"]
    o['sh']={'cols':cols,'Promoters':g('SHPRO'),'FIIs':g('SHFII'),'DIIs':g('SHDII'),'Government':g('SHGOV'),'Public':g('SHPUB')}
  return o
B={}
for t,(seg,short,name,al) in META.items():
  o=parse(t);o.update(seg=seg,kind='gen',short=short,name=name,alias=al+[t.lower()]);B[t]=o
# kpis
for line in open(R+'kpi.txt'):
  t,kv,note=line.rstrip('\n').split('|',2)
  kp={}
  for p in kv.split(';'):
    k,v=p.split('=',1)
    if k=='rd': kp[k]=v
    else: kp[k]=None if v=='null' else float(v)
  B[t]['kp']=kp;B[t]['kn']=note
# prices
mi=lambda y,m:(y-2021)*12+m-1
PX={}
for line in open(R+'px3.txt'):
  t,s=line.strip().split('|');a=[None]*72
  for p in s.split():
    k,v=p.split('=');y,m=map(int,k.split('-'));a[mi(y,m)]=float(v.replace(',',''))
  a[71]=B[t]['price'];PX[t]=a
day={}
for line in open(R+'day.txt'):
  if line.startswith('DATE'):continue
  t,pc,c,dl=line.strip().split('|');day[t]=[round((float(c)/float(pc)-1)*100,2),float(dl)]
idx=[];asof=''
for line in open(R+'idx.txt'):
  if line.startswith('DATE'):
    asof=line.split('=',1)[1].split(' close')[0].strip();continue
  n,l,ch,p,pe,pb=line.strip().split('|');idx.append([n,float(l),float(ch),float(p),float(pe),float(pb)])
upd={}
for line in open(R+'upd.txt'):
  f=line.strip().split('|');t,pr,ch,dt=f[:4];upd[t]=[float(pr),None if ch=='null' else float(ch),dt]
js='const UPD='+json.dumps(upd,separators=(',',':'))+';\n'+'Object.assign(B,'+json.dumps(B,separators=(',',':'))+');\nObject.assign(PX,'+json.dumps(PX,separators=(',',':'))+');\nconst DAY='+json.dumps(day,separators=(',',':'))+';\nconst IDX='+json.dumps(idx,separators=(',',':'))+';\nconst ASOF="'+asof+'";\n'
open(ROOT/'src'/'data3.js','w').write(js)
print(len(B),'companies',len(js),'bytes')
for t in B:
  n=sum(v is not None for v in PX[t]);print(t,n,B[t]['q'] is not None,B[t]['sh'] is not None)
