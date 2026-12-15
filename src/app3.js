{
const $=id=>document.getElementById(id);
const T=Object.keys(B);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=v=>v!=null&&isFinite(v);
const nf=(v,d=0)=>!ok(v)?'–':v.toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d});
const rs=(v,d)=>!ok(v)?'–':'₹'+nf(v,d==null?(Math.abs(v)<100?1:0):d);
const pc=(v,d=1)=>!ok(v)?'–':nf(v,d)+'%';
const sg=(v,d=1)=>!ok(v)?'n/a':(v>=0?'+':'')+nf(v,d)+'%';
const cls=v=>!ok(v)?'':v>=0?'pos':'neg';
const med=a=>{a=a.filter(ok).sort((x,y)=>x-y);if(!a.length)return null;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const avg=a=>{a=a.filter(ok);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
const MONTHS=[];for(let y=2021;y<=2026;y++)for(let m=0;m<12;m++)MONTHS.push(new Date(y,m,1).toLocaleString('en-IN',{month:'short'})+' '+y);
MONTHS[71]='Latest';
const SEC={pvt:{n:'Private banks',s:'Private bank',hero:'#0e2440',m:'pb'},psu:{n:'PSU banks',s:'PSU bank',hero:'#5a1a1f',m:'pb'},nbfc:{n:'NBFCs',s:'NBFC',hero:'#0d4a3b',m:'pb'},ins:{n:'Insurance',s:'Life insurer',hero:'#3e2258',m:'pev'},cap:{n:'Capital markets',s:'Capital markets',hero:'#0c4a60',m:'pe'},infra:{n:'Market infra',s:'Market infrastructure',hero:'#45390e',m:'pe'}};
const ORDER=['pvt','psu','nbfc','ins','cap','infra'];
const PD={CANBK:'14 Dec 2026, intraday',INDIANB:'14 Dec 2026, intraday',MAHABANK:'14 Dec 2026, intraday'};
const closeLab=s=>{const m=/^(\d{1,2} [A-Z][a-z]{2} \d{4}), (\d{1,2}):(\d{2}) ([ap])m$/.exec(s||'');if(!m)return s;const h=(+m[2])%12+(m[4]==='p'?12:0);return h*60+(+m[3])>=930?'close, '+m[1]:s};
const pdate=t=>B[t].pdate?closeLab(B[t].pdate):B[t].kind==='gen'?B[t].date.replace('close ','close, '):(PD[t]||'close, 11 Dec 2026');
const inSeg=s=>T.filter(t=>B[t].seg===s);
const isBank=t=>B[t].kind!=='gen';
const flag=t=>`<span class="flag">${t}</span>`;
const NA='not in sources checked';

// ---------- derived ----------
function interp(anch,n){anch=anch.filter(p=>ok(p[1])).sort((a,b)=>a[0]-b[0]);const o=[];for(let i=0;i<n;i++){let a=null,b=null;for(const p of anch){if(p[0]<=i)a=p;if(p[0]>=i&&!b)b=p}
 if(!a&&!b){o.push(null);continue}if(!a){o.push(b[1]);continue}if(!b){o.push(a[1]);continue}if(a[0]===b[0]){o.push(a[1]);continue}o.push(a[1]+(b[1]-a[1])*(i-a[0])/(b[0]-a[0]))}return o}
const ret=(t,k)=>{const p=PX[t],a=p[71],b=p[71-k];return ok(a)&&ok(b)?(a/b-1)*100:null};
for(const t of T){const u=UPD[t],b=B[t];b.dl=DAY[t]?DAY[t][1]:null;b.dch=null;if(u){const f=u[0]/b.price;b.mcap*=f;b.pe*=f;if(b.dy)b.dy/=f;b.price=u[0];PX[t][71]=u[0];b.pdate=u[2];b.dch=u[1];if(!u[2].includes(ASOF))b.dl=null}}
for(const t of T){const b=B[t],q=b.q,p=b.pl,s=b.bs;
 b.shares=b.mcap/b.price;
 const shY=p.np.slice(0,7).map((n,i)=>ok(p.eps[i])&&p.eps[i]>0.05?n/p.eps[i]:b.shares);
 b.bvps=s.eqc.slice(0,7).map((e,i)=>(e+s.res[i])/shY[i]);
 b.ttmEps=p.eps[7];b.pb=b.price/b.bv;
 const ea=p.eps.slice(0,7).map((e,i)=>[-10+12*i,e]);
 if(q){const tt=i=>q.eps.slice(i-3,i+1).reduce((x,y)=>x+y,0);[[56,3],[59,4],[65,6],[68,7]].forEach(([m,i])=>ea.push([m,tt(i)]))}else ea.push([68,b.ttmEps]);
 b.ttm=interp(ea,72).map(v=>v>0?v:null);
 const ba=b.bvps.map((v,i)=>[-10+12*i,v]);ba.push([68,b.bv]);b.bvm=interp(ba,72);
 const px=PX[t],cap=isBank(t)?80:150;
 b.peS=px.map((v,i)=>ok(v)&&b.ttm[i]?v/b.ttm[i]:null).map(v=>v!=null&&v<cap?v:null);
 b.pbS=px.map((v,i)=>ok(v)&&b.bvm[i]?v/b.bvm[i]:null);
 b.med5=med(b.peS.slice(12));b.medPB5=med(b.pbS.slice(12));
 b.roaC=p.np[7]/s.tot[s.tot.length-1]*100;
 if(q){b.h1=q.eps[6]+q.eps[7];b.revG=(q.rev[7]/q.rev[3]-1)*100;b.patG=q.np[3]>0&&q.np[7]>0?(q.np[7]/q.np[3]-1)*100:null;b.opm=isBank(t)?null:q.op[7]/q.rev[7]*100}
 else{b.h1=null;b.revG=null;b.patG=null;b.opm=null}
 b.epsCagr=p.eps[3]>0&&p.eps[6]>0?(Math.pow(p.eps[6]/p.eps[3],1/3)-1)*100:null;
 if(!isBank(t)){b.k={};const eq=s.eqc.map((e,i)=>e+s.res[i]);b.roeH=p.np.slice(0,7).map((n,i)=>n/(i?(eq[i]+eq[i-1])/2:eq[i])*100);b.de=s.bor[s.bor.length-1]/eq[eq.length-1];
  const kp=b.kp||{};b.kp=kp;if(b.seg==='ins'&&ok(kp.ev)){b.evps=kp.ev*(kp.stake||100)/100/b.shares;b.pev=b.price/b.evps}}
 b.r1=ret(t,1);b.r3=ret(t,3);b.r6=ret(t,6);b.r12=ret(t,12);
 const last10=px.slice(61,71).filter(ok);b.sma=last10.length>=8?avg(last10):null;
 b.day=ok(b.dch)?[b.dch,b.dl]:null;
}
// default valuation for non-banks
const GD={nbfc:18,cap:15,infra:15},GS={MUTHOOTFIN:12,KFINTECH:12,BSE:18,MCX:18,LTF:20},RV={LICI:11,SBILIFE:17,HDFCLIFE:15,ICICIPRULI:13,MFSL:17};
const r05=v=>Math.round(v*2)/2,r005=v=>Math.round(v*20)/20;
for(const t of T){const b=B[t];if(isBank(t))continue;
 if(b.seg==='ins'){const r=RV[t]||14,cp=b.pev||1.5;const e=k=>+(b.evps*Math.pow(1+k/100,.5)).toFixed(1);
  b.val={bear:{e:e(r-4),g1:r-4,g2:r-4,pe:r005(cp*.8)},base:{e:e(r),g1:r,g2:r,pe:r005(cp)},bull:{e:e(r+3),g1:r+3,g2:r+3,pe:r005(cp*1.15)}}}
 else{const g=GS[t]||GD[b.seg],e=k=>+(b.ttmEps*Math.pow(1+k/100,.5)).toFixed(2);let m=b.med5||b.pe;m=Math.min(Math.max(m,b.pe*.75),b.pe*1.1);const bp=r05(m);
  b.val={bear:{e:e(g-8),g1:g-8,g2:g-8,pe:r05(bp*.8)},base:{e:e(g),g1:g,g2:g,pe:bp},bull:{e:e(g+5),g1:g+5,g2:g+5,pe:r05(bp*1.2)}}}}
// sector aggregates
const SA={};for(const s of ORDER){const m=inSeg(s);const ix=[];for(let i=59;i<=71;i++){ix.push(avg(m.map(t=>{const p=PX[t];return ok(p[i])&&ok(p[59])?p[i]/p[59]*100:null})))}
 const mv=SEC[s].m==='pev'?med(m.map(t=>B[t].pev)):SEC[s].m==='pb'?med(m.map(t=>B[t].pb)):med(m.map(t=>B[t].pe));
 SA[s]={m,ix,r1:avg(m.map(t=>B[t].r1)),r3:avg(m.map(t=>B[t].r3)),r6:avg(m.map(t=>B[t].r6)),r12:avg(m.map(t=>B[t].r12)),mv,mcap:m.reduce((a,t)=>a+B[t].mcap,0),
  best:m.filter(t=>ok(B[t].r12)).sort((a,b)=>B[b].r12-B[a].r12)[0],top:m.slice().sort((a,b)=>B[b].mcap-B[a].mcap)[0]}}
const LOW={pvt:'private banks',psu:'PSU banks',nbfc:'NBFCs',ins:'life insurers',cap:'capital markets companies',infra:'market infrastructure companies'};
const MLAB={pb:'median P/B',pev:'median P/EV',pe:'median P/E'};

// ---------- chart ----------
function chart(svg,labels,series,o={}){
 const draw=()=>{const W=svg.clientWidth||600,H=svg.clientHeight||260,L=o.L||52,R=12,Tp=12,Bt=26;
  const all=series.flatMap(s=>s.v).filter(ok);if(!all.length){svg.innerHTML=`<text x="12" y="30" font-size="14" fill="var(--mut)">No data in the sources checked</text>`;return}
  let lo=Math.min(...all),hi=Math.max(...all);if(o.zero){lo=Math.min(0,lo);hi=Math.max(0,hi)}const pad=(hi-lo)*.08||1;lo=o.zero?lo:lo-pad;hi+=pad;
  const n=labels.length,x=i=>o.bars?L+(W-L-R)*(i+.5)/n:L+(W-L-R)*(n===1?.5:i/(n-1)),y=v=>Tp+(H-Tp-Bt)*(1-(v-lo)/(hi-lo));
  let g='';const st=(hi-lo)/4;for(let k=0;k<=4;k++){const v=lo+st*k;g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${y(v)+4}" font-size="12" text-anchor="end" fill="var(--mut)">${esc(o.f?o.f(v):nf(v,hi-lo<10?1:0))}</text>`}
  const step=Math.max(1,Math.ceil(n/(W/90)));for(let i=0;i<n;i+=step)g+=`<text x="${x(i)}" y="${H-6}" font-size="12" text-anchor="middle" fill="var(--mut)">${esc(labels[i])}</text>`;
  for(const s of series){if(o.bars){const bw=Math.min(48,Math.max(4,(W-L-R)/n*.6));s.v.forEach((v,i)=>{if(!ok(v))return;const y0=y(Math.max(0,lo)),y1=y(v);g+=`<rect x="${x(i)-bw/2}" y="${Math.min(y0,y1)}" width="${bw}" height="${Math.max(1,Math.abs(y0-y1))}" rx="3" fill="${v<0?'var(--dn)':s.c||'var(--acc)'}"/>`});continue}
   let d='',pen=false;s.v.forEach((v,i)=>{if(!ok(v)){pen=false;return}d+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);pen=true});
   g+=`<path d="${d}" fill="none" stroke="${s.c||'var(--ink)'}" stroke-width="2" ${s.dash?'stroke-dasharray="5 5"':''}/>`;
   if(s.lab){const li=s.dash?s.v.findIndex(ok):s.v.length-1-[...s.v].reverse().findIndex(ok);const lv=s.v[li];if(ok(lv))g+=`<text x="${s.dash?W-R:Math.min(x(li)+6,W-R)}" y="${y(lv)-6}" font-size="12" font-weight="${s.dash?500:700}" text-anchor="end" fill="${s.dash?'var(--mut)':(s.c||'var(--ink)')}">${esc(s.lab)}</text>`}}
  g+=`<line class="xh" y1="${Tp}" y2="${H-Bt}" stroke="var(--mut)" stroke-width="1" style="display:none"/><circle class="dot" r="5" fill="var(--ink)" stroke="var(--bg)" stroke-width="2" style="display:none"/><rect x="${L}" y="0" width="${W-L-R}" height="${H}" fill="transparent" class="hit"/>`;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
  const tip=svg.parentNode.querySelector('.tip'),xh=svg.querySelector('.xh'),dot=svg.querySelector('.dot'),hit=svg.querySelector('.hit');
  const mv=e=>{const r=svg.getBoundingClientRect();const fr=(e.clientX-r.left-L)/((W-L-R)||1);const i=Math.max(0,Math.min(n-1,o.bars?Math.floor(fr*n):Math.round(fr*(n-1))));const v=series[0].v[i];
   xh.setAttribute('x1',x(i));xh.setAttribute('x2',x(i));xh.style.display='';if(ok(v)&&!o.bars){dot.setAttribute('cx',x(i));dot.setAttribute('cy',y(v));dot.style.display=''}else dot.style.display='none';
   tip.textContent=labels[i]+': '+(o.tipAll?series.map(s=>s.name+' '+(ok(s.v[i])?(o.f?o.f(s.v[i]):nf(s.v[i],2)):'n/a')).join(' · '):(!ok(v)?'n/a':(o.f?o.f(v):nf(v,2)))+(o.extra?o.extra(i):''));tip.style.display='block';
   const tx=Math.min(x(i)+10,W-tip.offsetWidth-4);tip.style.left=Math.max(0,tx)+'px';tip.style.top='4px'};
  hit.addEventListener('pointermove',mv);hit.addEventListener('pointerleave',()=>{tip.style.display='none';xh.style.display='none';dot.style.display='none'})};
 svg._d=draw;draw();
}
const spark=(v,c)=>{const a=v.filter(ok);if(a.length<2)return'';const lo=Math.min(...a),hi=Math.max(...a),W=120,H=34;const x=i=>i/(v.length-1)*W,y=u=>H-2-(u-lo)/((hi-lo)||1)*(H-4);let d='',p=false;v.forEach((u,i)=>{if(!ok(u)){p=false;return}d+=(p?'L':'M')+x(i).toFixed(1)+' '+y(u).toFixed(1);p=true});return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="${c}" stroke-width="2"/></svg>`};
const ro=new ResizeObserver(es=>es.forEach(e=>e.target._d&&e.target._d()));
['cH','cPE','cPB','cEPS','cNPA','cROE','cSc','cSh','cBt'].forEach(i=>ro.observe($(i)));

// ---------- price chart: candles or line, 6M to 10Y ----------
const PR=[['6M','d',182],['1Y','d',366],['3Y','w',1096],['5Y','w',1827],['10Y','m',3653]];
let hrk='6M',hmode='candle';
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dOf=n=>new Date(n*864e5),fdate=d=>d.getUTCDate()+' '+MON[d.getUTCMonth()]+' '+d.getUTCFullYear();
function bars(t,k){const o=(typeof OHLC!=='undefined'&&OHLC[t])||null;if(!o)return null;const [,f,span]=PR.find(r=>r[0]===k),s=o[f];if(!s)return null;
 const out=[];let day=s.s;for(let i=0;i*4<s.v.length;i++){if(i)day+=s.t[i-1];out.push({n:day,o:s.v[4*i],h:s.v[4*i+1],l:s.v[4*i+2],c:s.v[4*i+3]})}
 const last=out[out.length-1].n,dd=o.d;let ld=dd.s;dd.t.forEach(x=>ld+=x);return {f,last:ld,bars:out.filter(b=>b.n>last-span)}}
function pchart(svg,P,mode){
 const draw=()=>{const W=svg.clientWidth||600,H=svg.clientHeight||320,L=56,R=12,Tp=12,Bt=26,B=P.bars,n=B.length,cd=mode==='candle';
  let lo=Infinity,hi=-Infinity;for(const b of B){lo=Math.min(lo,cd?b.l:b.c);hi=Math.max(hi,cd?b.h:b.c)}const pad=(hi-lo)*.06||1;lo-=pad;hi+=pad;
  const bw=(W-L-R)/n,x=i=>L+bw*(i+.5),y=v=>Tp+(H-Tp-Bt)*(1-(v-lo)/(hi-lo));
  let g='';const st=(hi-lo)/4;for(let k=0;k<=4;k++){const v=lo+st*k;g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${y(v)+4}" font-size="12" text-anchor="end" fill="var(--mut)">${esc(rs(v,v<100?1:0))}</text>`}
  // x labels on month or year boundaries, thinned to fit
  const months=(dOf(B[n-1].n).getUTCFullYear()-dOf(B[0].n).getUTCFullYear())*12+dOf(B[n-1].n).getUTCMonth()-dOf(B[0].n).getUTCMonth()+1,fit=Math.max(1,Math.floor((W-L-R)/78));
  const step=[1,2,3,6,12,24].find(s=>months/s<=fit)||24;let pm=null;
  B.forEach((b,i)=>{const d=dOf(b.n),m=d.getUTCFullYear()*12+d.getUTCMonth();if(pm!==null&&m!==pm&&m%step===0){const lab=step>=12?String(d.getUTCFullYear()):MON[d.getUTCMonth()]+" '"+String(d.getUTCFullYear()).slice(2);if(x(i)>L+20&&x(i)<W-R-20)g+=`<text x="${x(i)}" y="${H-6}" font-size="12" text-anchor="middle" fill="var(--mut)">${lab}</text>`}pm=m});
  if(cd){const body=Math.max(2,Math.min(16,bw*.72));let uw='',dw='',ub='',db='';
   B.forEach((b,i)=>{const up=b.c>=b.o,X=x(i).toFixed(1),w=`M${X} ${y(b.h).toFixed(1)}V${y(b.l).toFixed(1)}`,t=y(Math.max(b.o,b.c)),hh=Math.max(1,Math.abs(y(b.o)-y(b.c))),r=`M${(x(i)-body/2).toFixed(1)} ${t.toFixed(1)}h${body.toFixed(1)}v${hh.toFixed(1)}h${(-body).toFixed(1)}z`;if(up){uw+=w;ub+=r}else{dw+=w;db+=r}});
   g+=`<path d="${uw}" stroke="var(--cu)" stroke-width="1.4" fill="none"/><path d="${dw}" stroke="var(--cd)" stroke-width="1.4" fill="none"/><path d="${ub}" fill="var(--cu)"/><path d="${db}" fill="var(--cd)"/>`}
  else{let d='';B.forEach((b,i)=>d+=(i?'L':'M')+x(i).toFixed(1)+' '+y(b.c).toFixed(1));
   g+=`<path d="${d}L${x(n-1).toFixed(1)} ${H-Bt}L${x(0).toFixed(1)} ${H-Bt}z" fill="var(--ink)" opacity=".07"/><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2"/>`}
  g+=`<line class="xh" y1="${Tp}" y2="${H-Bt}" stroke="var(--mut)" stroke-width="1" style="display:none"/><circle class="dot" r="5" fill="var(--ink)" stroke="var(--bg)" stroke-width="2" style="display:none"/><rect x="${L}" y="0" width="${W-L-R}" height="${H}" fill="transparent" class="hit"/>`;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g;
  const tip=svg.parentNode.querySelector('.tip'),xh=svg.querySelector('.xh'),dot=svg.querySelector('.dot'),hit=svg.querySelector('.hit'),pf=v=>rs(v,v<100?2:v<1000?1:0);
  const mv=e=>{const r=svg.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.floor((e.clientX-r.left-L)/bw))),b=B[i],pv=i?B[i-1].c:null,ch=pv?(b.c/pv-1)*100:null;
   xh.setAttribute('x1',x(i));xh.setAttribute('x2',x(i));xh.style.display='';if(!cd){dot.setAttribute('cx',x(i));dot.setAttribute('cy',y(b.c));dot.style.display=''}
   const lab=P.f==='d'?fdate(dOf(b.n)):P.f==='w'?'Week of '+fdate(dOf(b.n)):MON[dOf(b.n).getUTCMonth()]+' '+dOf(b.n).getUTCFullYear();
   tip.textContent=lab+' · '+(cd?`O ${pf(b.o)} H ${pf(b.h)} L ${pf(b.l)} C ${pf(b.c)}`:pf(b.c))+(ch==null?'':` (${sg(ch,2)})`);tip.style.display='block';
   tip.style.left=Math.max(0,Math.min(x(i)+10,W-tip.offsetWidth-4))+'px';tip.style.top='4px'};
  hit.addEventListener('pointermove',mv);hit.addEventListener('pointerleave',()=>{tip.style.display='none';xh.style.display='none';dot.style.display='none'})};
 svg._d=draw;draw();
}
function priceChart(b){
 const P=bars(cur,hrk),el=$('hctl');
 el.innerHTML=PR.map(([k])=>`<button type="button" data-k="${k}" class="${hrk===k?'on':''}" aria-pressed="${hrk===k}">${k}</button>`).join('')+
  `<span class="seg2" role="group" aria-label="Chart type">${[['candle','Candles'],['line','Line']].map(([k,l])=>`<button type="button" data-m="${k}" class="${hmode===k?'on':''}" aria-pressed="${hmode===k}">${l}</button>`).join('')}</span>`;
 el.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{hrk=x.dataset.k;priceChart(b)});
 el.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{hmode=x.dataset.m;priceChart(b)});
 const n={'6M':6,'1Y':12,'3Y':36,'5Y':60,'10Y':72}[hrk],pxm=PX[cur].slice(-n).filter(ok).length,cov=P&&P.bars.length>1?(P.bars[P.bars.length-1].n-P.bars[0].n)/30.4:0;
 // the monthly-close line takes over when the daily feed is missing or much shorter than it
 if(!P||P.bars.length<2||(cov<n*.5&&pxm>cov+3)){chart($('cH'),MONTHS.slice(-n),[{v:PX[cur].slice(-n)}],{f:v=>rs(v)});
  $('hcap').textContent=`Daily history only goes back ${P?Math.round(cov)+' months':'a short way'} for this company in the price feed, so this view shows the monthly close${n<({'5Y':60,'10Y':120}[hrk]||0)?' for the 6 years on file':''}.`;return}
 pchart($('cH'),P,hmode);
 const B=P.bars,ch=(B[B.length-1].c/B[0].o-1)*100;
 $('cH').setAttribute('aria-label',`${b.name} share price, ${hrk}, ${hmode==='candle'?'candlestick':'line'} chart`);
 const span={'6M':6,'1Y':12,'3Y':36,'5Y':60,'10Y':120}[hrk],short=cov<span*.9;
 $('hcap').innerHTML=`${short?'Change since '+MON[dOf(B[0].n).getUTCMonth()]+' '+dOf(B[0].n).getUTCFullYear()+' (start of the series)':hrk+' change'} <b class="${cls(ch)}">${sg(ch,1)}</b>. ${{d:'Daily',w:'Weekly',m:'Monthly'}[P.f]} ${hmode==='candle'?'candles':'closes'}, split and bonus adjusted. Last close ${fdate(dOf(P.last))}.`;
}

let cur='HDFCBANK',hr=12,rr=60,btm=null;
const ranges=[['1Y',12],['3Y',36],['6Y',72]];
function rangeCtl(el,get,set){el.innerHTML=ranges.map(([l,n])=>`<button type="button" data-n="${n}" class="${get()===n?'on':''}">${l}</button>`).join('');
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{set(+b.dataset.n);render()})}

// ---------- state ----------
const LS='bfsival3';let saved={};try{saved=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}
const store=()=>{try{localStorage.setItem(LS,JSON.stringify(saved))}catch(e){}};
const DK={pvt:[13,8],psu:[14,7],nbfc:[14,10],ins:[13,9],cap:[12.5,9],infra:[12.5,9]};
const vs=t=>saved[t]||(saved[t]={v:JSON.parse(JSON.stringify(B[t].val)),w:[25,50,25],y:1,ke:DK[B[t].seg][0],g:DK[B[t].seg][1],rs:null});
function project(b,s){const e1=s.e,e2=e1*(1+s.g1/100),e3=e2*(1+s.g2/100);const dp=(b.pl.dpo[6]||0)/100;const bv0=b.bvps[6];const v1=bv0+e1*(1-dp),v2=v1+e2*(1-dp),v3=v2+e3*(1-dp);return{e:[e1,e2,e3],bv:[v1,v2,v3]}}
function valuation(b,st){const o={};let w=0,ws=0;['bear','base','bull'].forEach((s,i)=>{const pr=project(b,st.v[s]);const eY=pr.e[st.y];const tp=eY*st.v[s].pe;o[s]={e:pr.e,eY,tp,up:(tp/b.price-1)*100,bvY:pr.bv[st.y]};w+=tp*st.w[i];ws+=st.w[i]});o.w=ws?w/ws:null;return o}

// ---------- static widgets ----------
function topStrip(){const cnt={};T.forEach(t=>cnt[pdate(t)]=(cnt[pdate(t)]||0)+1);const MODE=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x])[0];
 $('idx').innerHTML=`<span class="lbl">NSE close, ${ASOF}</span>`+IDX.map(([n,l,ch,p,pe,pb])=>`<span class="ix"><b>${esc(n)}</b> ${nf(l,1)} <span class="${cls(ch)}">${ch>=0?'▲':'▼'} ${nf(Math.abs(ch),1)} (${sg(p,2)})</span> <small>P/E ${nf(pe,1)} · P/B ${nf(pb,2)}</small></span>`).join('');
 const items=ORDER.flatMap(s=>inSeg(s)).map(t=>{const b=B[t],v=b.day?b.day[0]:null,lab=pdate(t)===MODE?'1D':'1D · '+pdate(t).replace(/ 20\d\d/,'').replace('close, ','');return `<button type="button" class="tk" data-t="${t}"><b>${esc(b.short)}</b> ${rs(b.price,b.price<100?2:0)} <span class="${cls(v)}">${ok(v)?(v>=0?'▲':'▼')+' '+nf(Math.abs(v),2)+'%':'1D n/a'}</span><small>${ok(v)?lab:''}</small></button>`}).join('');
 $('tape').innerHTML=`<div class="run">${items}</div><div class="run" aria-hidden="true">${items}</div>`;
 $('tape').querySelectorAll('button').forEach(x=>x.onclick=()=>go(x.dataset.t));
}
function cards(){
 const s0=B[cur].seg;
 $('cards').innerHTML=ORDER.map(s=>{const a=SA[s],c=a.r12>=0?'var(--up)':'var(--dn)';return `<button type="button" class="card ${s===s0?'on':''}" data-s="${s}" role="tab" aria-selected="${s===s0}"><span class="cn">${SEC[s].n}<small>${a.m.length} cos</small></span>
 <span class="cv"><em>${MLAB[SEC[s].m]}</em><strong>${nf(a.mv,2)}×</strong></span>${spark(a.ix,c)}
 <span class="cr"><span>1M <b class="${cls(a.r1)}">${sg(a.r1)}</b></span><span>1Y <b class="${cls(a.r12)}">${sg(a.r12)}</b></span></span>
 <span class="cb">Best 1Y: ${esc(B[a.best]?.short||'–')} ${sg(B[a.best]?.r12,0)}</span></button>`}).join('');
 $('cards').querySelectorAll('.card').forEach(x=>x.onclick=()=>{const s=x.dataset.s;if(B[cur].seg!==s)go(SA[s].top)});
 const c=$('cards'),on=c.querySelector('.card.on');if(on&&cards.last!==s0){cards.last=s0;requestAnimationFrame(()=>{c.style.scrollBehavior='auto';c.scrollLeft=on.offsetLeft-(c.clientWidth-on.offsetWidth)/2;c.style.scrollBehavior=''})}
}
$('cl').onclick=()=>$('cards').scrollBy({left:-280,behavior:'smooth'});$('cr').onclick=()=>$('cards').scrollBy({left:280,behavior:'smooth'});

// ---------- side panels (wide screens only; hidden by CSS below 1360px) ----------
function sideList(){
 const row=t=>{const b=B[t],v=b.day?b.day[0]:null;return `<button type="button" class="sr" data-t="${t}" data-q="${esc((t+' '+b.name+' '+b.short+' '+b.alias.join(' ')).toLowerCase())}"><span class="sn">${esc(b.name)}</span><span class="sp2">${rs(b.price,b.price<100?2:0)}</span><span class="sc2 ${cls(v)}">${ok(v)?(v>=0?'▲':'▼')+nf(Math.abs(v),2)+'%':'n/a'}</span></button>`};
 $('splL').innerHTML=ORDER.map(s=>`<div class="sg" data-s="${s}"><h4>${SEC[s].n}<small>${inSeg(s).length}</small></h4>${inSeg(s).map(row).join('')}</div>`).join('')+'<p class="spe" id="splE" hidden>No match. Try a ticker such as SBIN.</p>';
 $('splL').querySelectorAll('.sr').forEach(x=>x.onclick=()=>go(x.dataset.t));
 const q=$('splQ');
 q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();let n=0;$('splL').querySelectorAll('.sg').forEach(g=>{let k=0;g.querySelectorAll('.sr').forEach(r=>{const m=!v||r.dataset.q.includes(v);r.hidden=!m;if(m)k++});g.hidden=!k;n+=k});$('splE').hidden=!!n});
 q.addEventListener('keydown',e=>{if(e.key==='Enter'){const r=$('splL').querySelector('.sr:not([hidden])');if(r){go(r.dataset.t);q.value='';q.dispatchEvent(new Event('input'))}}});
}
function sidePanels(b,st,V,ins,YL){
 if(!sidePanels.done){sidePanels.done=1;sideList()}
 const L=$('splL');L.querySelectorAll('.sr').forEach(r=>{const on=r.dataset.t===cur;r.classList.toggle('on',on);r.setAttribute('aria-current',on?'true':'false')});
 const a=L.querySelector('.sr.on');if(a&&getComputedStyle($('spl')).display!=='none'){const box=$('splS'),top=a.offsetTop-box.offsetTop;if(top<box.scrollTop||top+a.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTop=top-box.clientHeight/2+a.offsetHeight/2}
 const d=b.day?b.day[0]:null,pos=ok(b.lo)&&ok(b.hi)&&b.hi>b.lo?Math.max(0,Math.min(100,(b.price-b.lo)/(b.hi-b.lo)*100)):null;
 const kv=[['Market cap',ok(b.mcap)?rs(b.mcap,0)+' cr':'n/a'],['P/E (TTM)',ok(b.pe)?nf(b.pe,1)+'×':'n/a'],ins?['P/EV',ok(b.pev)?nf(b.pev,2)+'×':'n/a']:['P/B',ok(b.pb)?nf(b.pb,2)+'×':'n/a'],['ROE',pc(b.roe)]];
 const LQ=ESQ[ESQ.length-1],r=(ES[cur]||{})[LQ];
 let es='<p class="spm">No pre-result estimate found for '+LQ+'.</p>';
 if(r){const v=ok(r.e)&&r.e?(r.a/r.e-1)*100:null,k=v==null?r.v:v>2?'beat':v<-2?'miss':'in',VL={beat:['Beat','up'],miss:['Miss','dn'],in:['In line','nt']};
  es=`<div class="spes">${k&&VL[k]?`<span class="pill ${VL[k][1]}">${VL[k][0]}</span>`:''}<span>${esc(r.m)} ${ok(r.a)?rs(r.a,0)+' cr':''}${ok(r.e)?` vs est. ${rs(r.e,0)} cr`:''}${v!=null?` <b class="${cls(v)}">(${sg(v)})</b>`:''}</span></div>`}
 const sc=[['Bear',V.bear],['Base',V.base],['Bull',V.bull]];
 $('spr').innerHTML=`<div class="sph"><b>${esc(b.name)}</b><span class="badge">${SEC[b.seg].s}</span></div>
 <div class="spx">${rs(b.price,b.price<100?2:0)} ${d!=null?`<span class="${cls(d)}">${sg(d,2)}</span>`:''}</div><small class="spm">${esc(pdate(cur))}</small>
 <div class="spk">${kv.map(([x,y])=>`<div><em>${x}</em><strong>${y}</strong></div>`).join('')}</div>
 <h4>52-week range</h4>${pos==null?'<p class="spm">n/a</p>':`<div class="rng"><i style="left:${pos.toFixed(1)}%"></i></div><div class="rngl"><span>${rs(b.lo)}</span><span>${rs(b.hi)}</span></div>`}
 <h4>Targets <small>on ${YL[st.y]}</small></h4><div class="sps">${sc.map(([n,o])=>`<div class="${n==='Base'?'b':''}"><em>${n}</em><strong>${rs(o.tp)}</strong><span class="${cls(o.up)}">${sg(o.up)}</span></div>`).join('')}</div>
 <p class="spm">My own assumptions, not broker targets. <a href="#intrinsic">Edit them</a></p>
 <h4>Earnings surprise <small>${LQ}</small></h4>${es}<p class="spm"><a href="#surprise">See the tracker</a></p>
 ${CC[cur]?`<div class="docs">${docLinks(CC[cur])}</div>`:''}`;
}

// ---------- render ----------
function render(){
 const b=B[cur],seg=b.seg,ST=inSeg(seg),bank=isBank(cur),st=vs(cur),px=PX[cur],S=SEC[seg],ins=seg==='ins';
 document.documentElement.style.setProperty('--hero',S.hero);
 document.title=b.name+' · BFSI Lens';
 cards();
 $('chips').innerHTML=ST.map(t=>`<button type="button" data-t="${t}" class="${t===cur?'on':''}">${esc(B[t].name)}</button>`).join('');
 $('chips').querySelectorAll('button').forEach(x=>x.onclick=()=>go(x.dataset.t));
 $('nm').innerHTML=esc(b.name)+`<span class="badge">${S.s}</span>`;
 $('tk').textContent=`NSE: ${cur}`+(b.bse?` · BSE: ${b.bse}`:'')+` · Face value ₹${b.fv}`;
 $('px').innerHTML=`${rs(b.price,b.price<100?2:0)} <small>${esc(pdate(cur))}</small>`;
 const offH=(b.price/b.hi-1)*100,abv=b.sma?(b.price/b.sma-1)*100:null;
 const chip=(l,v,c='')=>`<span class="hc"><em>${l}</em><b class="${c}">${v}</b></span>`;
 $('pxd').innerHTML=(b.day?chip('1D',sg(b.day[0],2),cls(b.day[0])):'')+chip('12M',sg(b.r12),cls(b.r12))+chip('52W range',`${rs(b.lo)} – ${rs(b.hi)}`)+chip('From 52W high',sg(offH,1),cls(offH))+(abv==null?'':chip('vs 10M avg',sg(abv,1),cls(abv)));
 const V=valuation(b,st),YL=ins?['Mar 2027E EV','Mar 2028E EV','Mar 2029E EV']:['FY27E EPS','FY28E EPS','FY29E EPS'];
 $('slab').innerHTML=`<span>Base-case target on ${YL[st.y]}</span><b>${rs(V.base.tp)} <span style="font-size:20px">(${sg(V.base.up)})</span></b><span>Bear ${rs(V.bear.tp)} · Bull ${rs(V.bull.tp)} · Probability-weighted ${rs(V.w)}</span>`;
 const kv=[['Market cap',rs(b.mcap,0)+' cr'],['P/E (TTM)',nf(b.pe,1)+'×'],ins?['P/EV',ok(b.pev)?nf(b.pev,2)+'×':'n/a']:['P/B',nf(b.pb,2)+'×'],['Book value',rs(b.bv)],['ROE',pc(b.roe)],['Dividend yield',pc(b.dy,2)]];
 $('kv').innerHTML=kv.map(([a,v])=>`<div><em>${a}</em><strong>${v}</strong></div>`).join('');
 priceChart(b);
 about(b,bank);ratios(b,bank,seg);charts(b,bank,seg);peers(b,ST,seg);tables(b,bank,seg);relative(b,ST,seg,st);intrinsic(b,st,V,ins,YL);backtest(b,seg);surprise(seg);concall(b);pulse(seg);sidePanels(b,st,V,ins,YL);
}
const ICO={ppt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 13l3-3 3 2 4-4"/></svg>',tr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h6"/></svg>',rec:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg>'};
const CCSRC={ca:'CompoundingAI / Cofacto call coverage',cf:'Cofacto call coverage',sv:'Sovrenn concall coverage',tr:'the company’s call transcript'};
function docLinks(c,full){
 if(!c)return '';
 const a=(u,cls,ic,t)=>`<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener">${ICO[ic]}${esc(t)}</a>`;
 let h=a(c.ppt,'pri','ppt',c.via?`${CCQ} results PPT (via Screener)`:`${CCQ} results PPT`);
 if(full&&c.tr)h+=a(c.tr,'','tr','Call transcript');
 if(full&&c.rec)h+=a(c.rec,'','rec','Call recording');
 return h;
}
function concall(b){
 const c=CC[cur];
 if(!c){$('ccH').textContent='Concall summary';$('ccsub').textContent='No concall summary yet for this company.';['ccmeta','ccBody','ccLinks'].forEach(i=>$(i).innerHTML='');$('cccap').textContent='';return}
 $('ccH').textContent=`Concall summary · ${CCQ}`;
 $('ccsub').textContent=`AI summary of ${b.name}’s latest earnings call (${c.d}), in the style of Screener’s concall notes: what management reported, what it guided, what analysts pushed on and what to watch.`;
 const T={'Positive':1,'Cautiously positive':2,'Neutral':3,'Cautious':4,'Negative':5};
 $('ccmeta').innerHTML=`<span class="tone t${T[c.tone]||3}">Tone: ${esc(c.tone)}</span><span class="why">${esc(c.why)}</span>`;
 const box=(t,a)=>a&&a.length?`<div class="box"><h3>${t}</h3><ul>${a.map(x=>{const m=/^([^:]{3,60}):\s(.+)$/.exec(x);return `<li>${m?`<b>${esc(m[1])}:</b> ${esc(m[2])}`:esc(x)}</li>`}).join('')}</ul></div>`:'';
 $('ccBody').innerHTML=box('Key highlights',c.hl)+box('Guidance and outlook',c.gd)+box('Analyst Q&amp;A',c.qa)+box('Risks and watch items',c.rk);
 $('ccLinks').innerHTML=docLinks(c,1);
 $('cccap').textContent=`Written by Claude (AI) from ${CCSRC[c.s]||CCSRC.ca}, not from a broker. Figures can carry summarising errors, so check anything important against the PPT or transcript.${c.qa&&c.qa.length?'':' The coverage used had no analyst Q&A for this call.'}`;
}
function about(b,bank){
 $('abtH').textContent=bank?'About the bank':'About the company';
 $('abt').textContent=b.about;
 const kp=b.kp||{};
 const facts=bank?b.facts:[['Sector',SEC[b.seg].n],['Market cap',rs(b.mcap,0)+' cr'],['52-week range',rs(b.lo)+' to '+rs(b.hi)],['ROCE',pc(b.roce)],['Q2 FY27 results',kp.rd||'n/a'],['Price as of',pdate(cur)]];
 $('facts').innerHTML=facts.map(([a,v])=>`<dt>${esc(a)}</dt><dd>${esc(v)}</dd>`).join('');
 const notes=bank?b.notes:[...(b.kn?b.kn.split(/(?<=\.)\s+(?=[A-Z0-9])/):[]),...(b.note2?[b.note2]:[])];
 $('notesH').textContent=bank?'Latest quarter: Q2 FY27 (Jul to Sep 2026)':'Q2 FY27 results, concall and guidance notes';
 $('notes').innerHTML=notes.length?notes.map(n=>`<li>${esc(n)}</li>`).join(''):'<li>No results commentary in the sources checked.</li>';
 const sh=b.sh;
 if(!sh){$('shr').innerHTML='<p class="cap">Shareholding is n/a: Screener had no shareholding table for this company.</p>';$('shH').textContent='Shareholding';chart($('cSh'),[],[{v:[]}]);$('deliv').textContent='';return}
 const cols=sh.cols,L=cols.length-1;$('shH').textContent='Shareholding, '+cols[L];
 const rows=['Promoters','FIIs','DIIs','Government','Public'].filter(h=>sh[h]&&sh[h].some(v=>v>0.05));
 const oth=100-rows.reduce((a,h)=>a+(sh[h][L]||0),0);
 $('shr').innerHTML=rows.map(h=>{const v=sh[h][L],d=v-sh[h][0];return `<div class="row" style="grid-template-columns:7em minmax(0,1fr) 8em"><span>${h}</span><div class="bar"><i style="width:${v}%"></i></div><span class="v">${pc(v,2)} <small class="${cls(d)}">${d>=0?'+':''}${nf(d,1)}</small></span></div>`}).join('')+(oth>1.5?`<div class="row" style="grid-template-columns:7em minmax(0,1fr) 8em"><span>Others</span><div class="bar"><i style="width:${oth}%;background:var(--grey)"></i></div><span class="v">${pc(oth,2)}</span></div>`:'');
 $('shcap').textContent=`Small figures show the change in percentage points since ${cols[0]}.`;
 const C=['var(--acc)','#d08a00','var(--up)','var(--mut)'];
 chart($('cSh'),cols.map(c=>c.replace(/(\w{3}) 20(\d\d)/,'$1 $2')),['Promoters','FIIs','DIIs','Public'].filter(h=>sh[h]&&sh[h].some(v=>v>0.05)).map((h,i)=>({v:sh[h],c:C[i],name:h,lab:h})),{f:v=>nf(v,1)+'%',tipAll:1});
 $('deliv').innerHTML=b.day&&ok(b.day[1])?`Delivery: <b>${pc(b.day[1],1)}</b> of NSE volume went to delivery on ${ASOF}.`:'Delivery %: n/a for this stock (only part of the NSE bhavcopy could be read).';
}
function tiles(tl){$('tiles').innerHTML=tl.map(([a,v,s])=>`<div class="tile"><em>${a}</em><strong>${v}</strong><small>${esc(s)}</small></div>`).join('')}
const tv=(v,f,s)=>ok(v)?[f(v),s]:['n/a',NA];
function ratios(b,bank,seg){
 if(bank){const k=b.k,v2=(v,d=2)=>v==null?'n/a':pc(v,d);
  tiles([['Net interest margin',v2(k.nim),k.nim==null?NA:(k.nimNote||'Q2 FY27')],['CASA ratio',v2(k.casa,1),k.casa==null?NA:(k.casaNote||'period end')],['Gross NPA',pc(b.q.gnpa[7],2),'Sep 2026'],['Net NPA',pc(b.q.nnpa[7],2),'Sep 2026'],['Provision coverage',v2(k.pcr,1),k.pcr==null?NA:(k.pcrNote||'Sep 2026')],['Capital adequacy (CAR)',v2(k.car),k.car==null?NA:'Basel III'],[k.cet1Note?'Tier 1 capital':'CET1 ratio',v2(k.cet1),k.cet1==null?NA:'Sep 2026'],['Cost to income',k.ci==null?'n/a':pc(k.ci,1)+(k.ciD?flag('calc'):''),k.ci==null?NA:(k.ciD?'opex ÷ (NII + other income)':'Q2 FY27')],['Credit cost',v2(k.cc),k.cc==null?NA:(k.ccNote||'annualised')],['ROA',k.roa!=null?pc(k.roa,2):pc(b.roaC,2)+flag('calc'),k.roa!=null?'Q2 FY27 annualised':'TTM profit ÷ latest total assets'],['ROE',pc(b.roe,1),'Screener, latest'],['NII growth',v2(k.niiG,1),k.niiG==null?NA:('YoY'+(k.nii?', NII ₹'+nf(k.nii)+' cr':''))],['Loan growth',v2(k.advG,1),k.advG==null?NA:'YoY'+(k.adv?', '+k.adv:'')],['Deposit growth',v2(k.depG,1),k.depG==null?NA:'YoY'+(k.dep?', '+k.dep:'')],['P/E · P/B',nf(b.pe,1)+'× · '+nf(b.pb,2)+'×','at the latest price'],['Dividend payout',pc(b.pl.dpo[6],0),'FY26']]);
  $('ratsub').innerHTML='Market ratios use the latest price shown at the top. Banking ratios are for Q2 FY27 (quarter ended 30 Sep 2026) as reported by the bank, unless tagged <span class="flag">calc</span>, which means I worked them out from reported figures.';return}
 const kp=b.kp,T2=(l,v,f,s)=>{const [a,c]=tv(v,f,s);return[l,a,c]},P=(d=1)=>v=>pc(v,d),cr=v=>'₹'+nf(v)+' cr';
 const common=[T2('Revenue growth',b.revG,v=>sg(v),'Q2 FY27 vs Q2 FY26'),T2('Profit growth',b.patG,v=>sg(v),'Q2 FY27 vs Q2 FY26'),T2('ROE',b.roe,P(1),'Screener, latest'),['P/E · P/B',nf(b.pe,1)+'× · '+nf(b.pb,2)+'×','at the latest price'],T2('3-yr EPS CAGR',b.epsCagr,P(1),'FY23 to FY26'+(b.epsCagr!=null?'':'')),T2('Dividend payout',b.pl.dpo[6],P(0),'FY26')];
 let tl;
 if(seg==='nbfc')tl=[T2('AUM / loan book',kp.aum,cr,'Sep 2026'),T2('AUM growth',kp.aumG,P(1),'YoY'),T2('Gross Stage 3 / GNPA',kp.gnpa,P(2),'Sep 2026'),T2('Net Stage 3 / NNPA',kp.nnpa,P(2),'Sep 2026'),T2('Credit cost',kp.cc,P(2),'annualised'),T2('ROA',kp.roa,P(2),'Q2 FY27 annualised'),T2('Cost of funds',kp.cof,P(2),'approx., annualised'),T2('Debt / equity',b.de,v=>nf(v,2)+'×','Sep 2026 balance sheet'),...common];
 else if(seg==='ins')tl=[T2('Embedded value',kp.ev,cr,(kp.stake?'Axis Max Life, 100%; ':'')+'Sep 2026'),T2('EV per share',b.evps,v=>rs(v),kp.stake?'look-through at '+kp.stake+'% stake':'EV ÷ shares'),T2('P/EV',b.pev,v=>nf(v,2)+'×','price ÷ EV per share'),T2('VNB, H1 FY27',kp.vnb,cr,ok(kp.vnbG)?'YoY '+sg(kp.vnbG):'value of new business'),T2('VNB margin',kp.vnbm,P(1),'H1 FY27'),T2('APE growth',kp.apeG,v=>sg(v),ok(kp.ape)?'APE ₹'+nf(kp.ape)+' cr':'YoY'),T2('Solvency ratio',kp.solv,v=>nf(v,2)+'×','regulatory minimum 1.5×'),T2('13th-month persistency',kp.p13,P(1),'H1 FY27'),T2('Operating RoEV',kp.roev,P(1),'rolling 12 months'),T2('Market share',kp.ms,P(1),seg==='ins'&&cur==='LICI'?'first-year premium':'individual / private'),...common];
 else if(seg==='cap')tl=[T2(cur==='ANGELONE'?'Clients':'AUM',cur==='ANGELONE'?kp.clients:kp.aum,cur==='ANGELONE'?v=>nf(v,2)+' mn':cr,cur==='ANGELONE'?'total client base':'Sep 2026'),T2(cur==='ANGELONE'?'Equity market share':'Market share',kp.ms,P(2),cur==='ANGELONE'?'overall equity turnover':'MF QAAUM'),T2('AUM growth',kp.aumG,P(1),'YoY'),T2(cur==='360ONE'?'ARR AUM':'MTF book',cur==='360ONE'?kp.arr:kp.mtf,cr,'Sep 2026'),T2('Operating margin',b.opm,P(1),'Q2 FY27'),T2('ROCE',b.roce,P(1),'Screener, latest'),T2('Dividend yield',b.dy,P(2),'trailing'),...common];
 else tl=[T2('EBITDA / operating margin',kp.ebm??b.opm,P(1),'Q2 FY27'),T2('Operating margin',b.opm,P(1),'Q2 FY27, Screener basis'),T2('ROCE',b.roce,P(1),'Screener, latest'),T2('Dividend yield',b.dy,P(2),'trailing'),T2('Debt / equity',b.de,v=>nf(v,2)+'×','Sep 2026'),...common];
 tiles(tl);
 $('ratsub').textContent='Market ratios use the latest price at the top. Operating metrics are Q2 FY27 / H1 FY27 figures from results coverage; n/a means the sources I checked did not give them. Growth rates are my calculation from Screener quarterly figures.';
}
function charts(b,bank,seg){
 rangeCtl($('rctl'),()=>rr,n=>rr=n);
 const lab=MONTHS.slice(-rr),pe=b.peS.slice(-rr),pb=b.pbS.slice(-rr),mpe=med(pe),mpb=med(pb);
 chart($('cPE'),lab,[{v:pe},{v:pe.map(()=>mpe),dash:1,c:'var(--mut)',lab:'median '+nf(mpe,1)+'×'}],{f:v=>nf(v,1)+'×'});
 chart($('cPB'),lab,[{v:pb},{v:pb.map(()=>mpb),dash:1,c:'var(--mut)',lab:'median '+nf(mpb,2)+'×'}],{f:v=>nf(v,2)+'×'});
 $('pecap').textContent=`Now ${nf(b.peS[71],1)}× against a median of ${nf(mpe,1)}× over this period.`+(pe.some(v=>v==null)?' Gaps are months with no price or where trailing EPS was too low for a meaningful P/E.':'');
 $('pbcap').textContent=`Now ${nf(b.pbS[71],2)}× against a median of ${nf(mpb,2)}×.`+(seg==='ins'?' For insurers P/EV matters more; only the current P/EV is available.':'');
 chart($('cEPS'),lab,[{v:b.ttm.slice(-rr)}],{f:v=>rs(v,1)});
 if(bank){$('c4h').textContent='Gross NPA by quarter (%)';chart($('cNPA'),QC,[{v:b.q.gnpa}],{bars:1,zero:1,f:v=>nf(v,2)+'%',extra:i=>' · NNPA '+nf(b.q.nnpa[i],2)+'%'})}
 else if(!b.q){$('c4h').textContent='Quarterly results';chart($('cNPA'),[],[{v:[]}])}
 else if(seg==='ins'){$('c4h').textContent='Net profit by quarter (₹ cr)';chart($('cNPA'),QC,[{v:b.q.np}],{bars:1,zero:1,f:v=>nf(v),extra:i=>' · revenue ₹'+nf(b.q.rev[i])+' cr'})}
 else{$('c4h').textContent='Revenue by quarter (₹ cr)';chart($('cNPA'),QC,[{v:b.q.rev}],{bars:1,zero:1,f:v=>nf(v),extra:i=>' · OPM '+nf(b.q.op[i]/b.q.rev[i]*100,0)+'% · PAT ₹'+nf(b.q.np[i])+' cr'})}
}
function peerCols(seg){
 const n=(f,d)=>x=>ok(f(x))?nf(f(x),d):'n/a',base=[['Price',x=>rs(x.price,x.price<100?1:0)],['Mcap ₹cr',x=>nf(x.mcap)]];
 if(seg==='pvt'||seg==='psu')return[...base,['P/E',n(x=>x.pe,1)],['P/B',n(x=>x.pb,2)],['ROE %',n(x=>x.roe,1)],['ROA %',n(x=>x.k.roa??x.roaC,2)],['NIM %',n(x=>x.k.nim,2)],['GNPA %',n(x=>x.q.gnpa[7],2)],['NNPA %',n(x=>x.q.nnpa[7],2)],['CASA %',n(x=>x.k.casa,1)],['CAR %',n(x=>x.k.car,2)],['Cost/inc %',n(x=>x.k.ci,1)],['Loan gr. %',n(x=>x.k.advG,0)],['PAT gr. %',x=>x.k.patG==null?'turnaround':nf(x.k.patG,0)]];
 if(seg==='nbfc')return[...base,['P/E',n(x=>x.pe,1)],['P/B',n(x=>x.pb,2)],['ROE %',n(x=>x.roe,1)],['AUM ₹cr',n(x=>x.kp.aum,0)],['AUM gr. %',n(x=>x.kp.aumG,0)],['GS3 %',n(x=>x.kp.gnpa,2)],['NS3 %',n(x=>x.kp.nnpa,2)],['Credit cost %',n(x=>x.kp.cc,2)],['ROA %',n(x=>x.kp.roa,2)],['D/E ×',n(x=>x.de,1)],['Rev gr. %',n(x=>x.revG,0)],['PAT gr. %',n(x=>x.patG,0)]];
 if(seg==='ins')return[...base,['P/EV',n(x=>x.pev,2)],['P/E',n(x=>x.pe,1)],['P/B',n(x=>x.pb,2)],['EV ₹cr',n(x=>x.kp.ev,0)],['VNB margin %',n(x=>x.kp.vnbm,1)],['VNB gr. %',n(x=>x.kp.vnbG,0)],['APE gr. %',n(x=>x.kp.apeG,0)],['Solvency ×',n(x=>x.kp.solv,2)],['13M persist. %',n(x=>x.kp.p13,1)],['RoEV %',n(x=>x.kp.roev,1)]];
 return[...base,['P/E',n(x=>x.pe,1)],['P/B',n(x=>x.pb,2)],['ROE %',n(x=>x.roe,1)],['ROCE %',n(x=>x.roce,1)],['Op. margin %',n(x=>x.opm,0)],['Rev gr. %',n(x=>x.revG,0)],['PAT gr. %',n(x=>x.patG,0)],['3y EPS CAGR %',n(x=>x.epsCagr,0)],['Div. yield %',n(x=>x.dy,2)],['Payout %',n(x=>x.pl.dpo[6],0)]];
}
function peers(b,ST,seg){
 const P=ST.map(t=>({t,x:B[t]})),cols=peerCols(seg),SN=LOW[seg];
 $('peersub').textContent=`All ${ST.length} ${SN} side by side, with the median in the last row. Only companies in the same sector are compared, so like is compared with like. n/a means the figure wasn't in the sources I checked.`;
 const medRow=cols.map((c,i)=>{if(i<2)return'';const vals=P.map(p=>parseFloat(String(c[1](p.x)).replace(/[₹,]/g,'')));const m=med(vals);return ok(m)?nf(m,Math.abs(m)<10?2:Math.abs(m)<100?1:0):'n/a'});
 $('peerT').innerHTML=`<thead><tr><th>${seg==='pvt'||seg==='psu'?'Bank':'Company'}</th>${cols.map(c=>`<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${P.map(({t,x})=>`<tr class="${t===cur?'sel':''}"><td><button type="button" class="lnk" data-t="${t}">${esc(x.name)}</button></td>${cols.map(c=>`<td>${c[1](x)}</td>`).join('')}</tr>`).join('')}<tr class="hl"><td>Median</td>${medRow.map(v=>`<td>${v}</td>`).join('')}</tr></tbody>`;
 $('peerT').querySelectorAll('button.lnk').forEach(x=>x.onclick=()=>go(x.dataset.t));
 const pbar=(ttl,f,d,s)=>{const vals=P.map(p=>f(p.x)),mx=Math.max(...vals.map(v=>ok(v)?v:0))||1;return `<div><h3>${ttl}</h3><div class="rows" style="margin-top:8px">${P.map((p,i)=>`<div class="row" style="grid-template-columns:7.5em minmax(0,1fr) 4.5em"><span style="font-size:14px;${p.t===cur?'font-weight:800':''}">${esc(p.x.short)}</span><div class="bar"><i style="width:${Math.max(0,ok(vals[i])?vals[i]:0)/mx*100}%;background:${p.t===cur?'var(--ink)':'var(--grey)'}"></i></div><span class="v">${ok(vals[i])?nf(vals[i],d)+s:'n/a'}</span></div>`).join('')}</div></div>`};
 const PB={pvt:[['P/B',x=>x.pb,2,'×'],['ROA %',x=>x.k.roa??x.roaC,2,''],['Gross NPA %',x=>x.q.gnpa[7],2,'']],nbfc:[['P/B',x=>x.pb,2,'×'],['ROE %',x=>x.roe,1,''],['Gross Stage 3 %',x=>x.kp.gnpa,2,'']],ins:[['P/EV',x=>x.pev,2,'×'],['VNB margin %',x=>x.kp.vnbm,1,''],['Solvency ×',x=>x.kp.solv,2,'']],cap:[['P/E',x=>x.pe,1,'×'],['ROE %',x=>x.roe,1,''],['Operating margin %',x=>x.opm,0,'']]};PB.psu=PB.pvt;PB.infra=PB.cap;
 $('peerBars').innerHTML=PB[seg].map(a=>pbar(...a)).join('');
}
function tables(b,bank,seg){
 const tb=(cols,rows)=>`<thead><tr><th></th>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(([n,a,f,hl])=>`<tr class="${hl?'hl':''}"><td>${n}</td>${a.map(v=>`<td class="${v<0?'neg':''}">${!ok(v)?'':f(v)}</td>`).join('')}</tr>`).join('')}</tbody>`;
 const n0=v=>nf(v),p0=v=>nf(v,0)+'%',p2=v=>nf(v,2)+'%',e2=v=>nf(v,2);
 const cons=bank?'Standalone':(cur==='LICI'||cur==='SBILIFE'||cur==='HDFCLIFE'||cur==='ICICIPRULI'?'Standalone':'Consolidated');
 const q=b.q,p=b.pl,s=b.bs;
 if(bank){
  $('qsub').textContent='Standalone, ₹ crore. Layout follows Screener: Revenue is interest earned; Expenses are operating expenses plus provisions; Financing profit is revenue less interest and expenses.';
  $('qT').innerHTML=tb(QC,[['Revenue',q.rev,n0],['Interest',q.int,n0],['Expenses',q.exp,n0],['Financing profit',q.fp,n0,1],['Financing margin %',q.fp.map((v,i)=>v/q.rev[i]*100),p0],['Other income',q.oi,n0],['Profit before tax',q.pbt,n0],['Tax %',q.tax,p0],['Net profit',q.np,n0,1],['EPS ₹',q.eps,e2],['Gross NPA %',q.gnpa,p2],['Net NPA %',q.nnpa,p2]]);
  $('plT').innerHTML=tb([...FC,'TTM'],[['Revenue',p.rev,n0],['Interest',p.int,n0],['Expenses',p.exp,n0],['Financing profit',p.fp,n0,1],['Other income',p.oi,n0],['Profit before tax',p.pbt,n0],['Tax %',p.tax,p0],['Net profit',p.np,n0,1],['Profit growth %',p.np.map((v,i)=>i&&i<7?(v/p.np[i-1]-1)*100:null),p0],['EPS ₹',p.eps,e2],['Dividend payout %',p.dpo,p0]]);
  $('roeH').textContent='Return on equity by year (%)';
  $('bsT').innerHTML=tb(s.cols,[['Equity capital',s.eqc,n0],['Reserves',s.res,n0],['Deposits',s.dep,n0],['Borrowings',s.bor,n0],['Other liabilities',s.oth,n0],['Total liabilities',s.tot,n0,1],['Fixed assets',s.fa,n0],['Investments',s.inv,n0],['Other assets (mainly loans)',s.oa,n0],['Total assets',s.tot,n0,1],['Book value / share ₹',[...b.bvps,s.cols.length>7?b.bv:null].slice(0,s.cols.length),v=>nf(v,1)],['Deposit growth %',s.dep.map((v,i)=>i?(v/s.dep[i-1]-1)*100:null),p0]]);
  $('bssub').textContent='Standalone, ₹ crore, as at 31 March. Book value per share is my calculation from net worth and the adjusted share count.';
 }else{
  const opl=seg==='nbfc'?'Financing / operating profit':'Operating profit';
  $('qsub').textContent=cons+', ₹ crore, from Screener. '+(seg==='ins'?'For insurers, revenue is mostly premium plus investment income and swings with market gains, so profit is the cleaner line.':seg==='nbfc'?'Revenue is mainly interest income; operating profit is after interest cost and before provisions as Screener lays it out.':'');
  $('qT').innerHTML=q?tb(QC,[['Revenue',q.rev,n0],[opl,q.op,n0,1],['Operating margin %',q.op.map((v,i)=>v/q.rev[i]*100),p0],['Net profit',q.np,n0,1],['Profit growth YoY %',q.np.map((v,i)=>i>3&&q.np[i-4]>0?(v/q.np[i-4]-1)*100:null),p0],['EPS ₹',q.eps,e2]]):'<tbody><tr><td>Quarterly results are n/a: Screener showed no quarterly table for this company.</td></tr></tbody>';
  $('plT').innerHTML=tb([...FC,'TTM'],[['Revenue',p.rev,n0],[opl,p.op,n0,1],['Operating margin %',p.op.map((v,i)=>v/p.rev[i]*100),p0],['Net profit',p.np,n0,1],['Profit growth %',p.np.map((v,i)=>i&&i<7&&p.np[i-1]>0?(v/p.np[i-1]-1)*100:null),p0],['EPS ₹',p.eps,e2],['Dividend payout %',p.dpo,p0]]);
  $('roeH').innerHTML='Return on equity by year (%) '+flag('calc');
  const eq=s.eqc.map((e,i)=>e+s.res[i]),oth=s.tot.map((v,i)=>v-eq[i]-s.bor[i]);
  $('bsT').innerHTML=tb(s.cols,[['Equity capital',s.eqc,n0],['Reserves',s.res,n0],['Net worth',eq,n0,1],['Borrowings',s.bor,n0],[seg==='ins'?'Policyholder funds and other liabilities':'Other liabilities',oth,n0],['Total liabilities',s.tot,n0,1],['Book value / share ₹',[...b.bvps,s.cols.length>7?b.bv:null].slice(0,s.cols.length),v=>nf(v,1)],['Debt / equity ×',s.bor.map((v,i)=>v/eq[i]),v=>nf(v,2)]]);
  $('bssub').textContent=cons+', ₹ crore, as at 31 March (last column Sep 2026). Book value per share is my calculation from net worth and the adjusted share count.';
 }
 $('plsub').textContent=(bank?'Standalone':cons)+', ₹ crore, financial years ending March. TTM is the four quarters to Sep 2026. EPS is adjusted for splits and bonuses.'+(b.note2?' '+b.note2:'');
 chart($('cROE'),FC.map(c=>'FY'+c.slice(-2)),[{v:b.roeH}],{bars:1,zero:1,f:v=>nf(v,0)+'%'});
}
function relative(b,ST,seg,st){
 const others=ST.filter(t=>t!==cur).map(t=>B[t]),SN=LOW[seg],ins=seg==='ins',pe=SEC[seg].m==='pe';
 $('relsub').textContent=`What the stock would be worth if it traded in line with other ${SN} or with its own history. Each bar is the implied price, and the red tick is today's price.`;
 const mPE=med(others.map(x=>x.pe)),mPB=med(others.map(x=>x.pb)),mPEV=med(others.map(x=>x.pev));
 if(st.rs==null)st.rs=isBank(cur)?b.k.rsD:ins?(b.kp.roev||RV[cur]||14):Math.round(Math.min(b.roe,pe?40:22));
 $('ke').value=st.ke;$('gl').value=st.g;$('rs').value=st.rs;$('rsl').firstChild.textContent=ins?'Sustainable RoEV %':'Sustainable ROE %';
 const j=(st.rs-st.g)/(st.ke-st.g),jpe=(1-st.g/st.rs)*(1+st.g/100)/((st.ke-st.g)/100);
 let rel;
 if(ins)rel=[[`Peer median P/EV (${nf(mPEV,2)}×) × EV/share ₹${nf(b.evps,0)}`,mPEV*b.evps],[`Peer median P/B (${nf(mPB,2)}×) × book ₹${nf(b.bv)}`,mPB*b.bv],[`Own 5-yr median P/B (${nf(b.medPB5,2)}×) × book`,b.medPB5*b.bv],[`Justified P/EV (${nf(j,2)}×) × EV/share`,j*b.evps]];
 else if(pe)rel=[[`Peer median P/E (${nf(mPE,1)}×) × TTM EPS ₹${nf(b.ttmEps,2)}`,mPE*b.ttmEps],[`Own 5-yr median P/E (${nf(b.med5,1)}×) × TTM EPS`,b.med5*b.ttmEps],[`Peer median P/B (${nf(mPB,2)}×) × book ₹${nf(b.bv)}`,mPB*b.bv],[`Justified P/E (${nf(jpe,1)}×) × TTM EPS`,jpe*b.ttmEps]];
 else rel=[[`Peer median P/E (${nf(mPE,1)}×) × TTM EPS ₹${nf(b.ttmEps,2)}`,mPE*b.ttmEps],[`Peer median P/B (${nf(mPB,2)}×) × book ₹${nf(b.bv)}`,mPB*b.bv],[`Own 5-yr median P/E (${nf(b.med5,1)}×) × TTM EPS`,b.med5*b.ttmEps],[`Own 5-yr median P/B (${nf(b.medPB5,2)}×) × book`,b.medPB5*b.bv],[`Justified P/B (${nf(j,2)}×) × book`,j*b.bv]];
 const okv=rel.filter(r=>r[1]>0&&isFinite(r[1]));const a=okv.reduce((s,r)=>s+r[1],0)/okv.length;rel.push(['Average of the '+okv.length,a]);
 const mx=Math.max(...rel.map(r=>ok(r[1])?r[1]:0),b.price)*1.08,L=rel.length-1;
 $('relRows').innerHTML=rel.map(([l,v],i)=>{const u=(v/b.price-1)*100;return `<div class="row"><span style="font-size:14px;${i===L?'font-weight:800':''}">${esc(l)}</span><div class="bar"><i style="width:${ok(v)?Math.max(0,v)/mx*100:0}%;${i===L?'background:var(--ink)':''}"></i><b style="left:${b.price/mx*100}%"></b></div><span class="v">${ok(v)?rs(v):'n/a'}<br><small class="${cls(u)}">${ok(u)?sg(u):''}</small></span></div>`}).join('');
 $('relcap').textContent=ins?'Justified P/EV = (RoEV − g) ÷ (cost of equity − g). Starting RoEV is the reported operating RoEV where available, otherwise my assumption.':pe?'Justified P/E = (1 − g ÷ ROE) × (1 + g) ÷ (cost of equity − g), a Gordon-growth multiple. Starting ROE is capped at 40% so very high current returns aren’t extrapolated forever.':'Justified P/B = (ROE − g) ÷ (cost of equity − g). The starting sustainable ROE is my assumption (for banks set per bank; for NBFCs today’s ROE, capped at 22%). Negative results are left out of the average.';
 scatter(seg);
}
function scatter(seg){const svg=$('cSc'),ins=seg==='ins',pe=SEC[seg].m==='pe';
 $('sch').textContent=ins?'P/EV against VNB margin, insurers':pe?`P/E against ROE, ${LOW[seg]}`:`P/B against ROE, ${LOW[seg]}`;
 $('scap').textContent=ins?'Insurers writing more profitable new business (higher VNB margin) usually earn a higher multiple of embedded value. Insurers without a reported margin are left off.':pe?'Higher-return businesses usually earn a higher P/E. Points above the cluster look expensive for their returns.':'Lenders that earn a higher return on equity usually trade at a higher price-to-book. Points far above the cluster look expensive for their returns; points below look cheap.';
 svg._d=()=>{const W=svg.clientWidth||500,H=svg.clientHeight||300,L=44,R=16,Tp=14,Bt=34;
 const pts=inSeg(seg).map(t=>{const x=B[t];return{t,n:x.short,x:ins?x.kp.vnbm:(x.k&&x.k.roeQ)??x.roe,y:ins?x.pev:pe?x.pe:x.pb}}).filter(p=>ok(p.x)&&ok(p.y));
 if(!pts.length){svg.innerHTML='';return}
 const x0=Math.min(0,...pts.map(p=>p.x)),x1=Math.max(...pts.map(p=>p.x))*1.15,y0=0,y1=Math.max(...pts.map(p=>p.y))*1.15;
 const X=v=>L+(W-L-R)*(v-x0)/(x1-x0),Y=v=>Tp+(H-Tp-Bt)*(1-(v-y0)/(y1-y0));let g='';
 for(let k=0;k<=4;k++){const v=y1*k/4;g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(v)+4}" font-size="12" text-anchor="end" fill="var(--mut)">${nf(v,pe?0:1)}×</text>`;const xv=x0+(x1-x0)*k/4;g+=`<text x="${X(xv)}" y="${H-16}" font-size="12" text-anchor="middle" fill="var(--mut)">${nf(xv,0)}%</text>`}
 g+=`<text x="${(L+W-R)/2}" y="${H-2}" font-size="12" text-anchor="middle" fill="var(--mut)">${ins?'VNB margin, H1 FY27':'ROE (latest)'}</text>`;
 pts.forEach(p=>{const s=p.t===cur;const lf=X(p.x)>W-90||pts.some(q=>q!==p&&q.x>p.x&&X(q.x)-X(p.x)<130&&Math.abs(Y(q.y)-Y(p.y))<18);g+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${s?8:6}" fill="${s?'var(--ink)':'var(--grey)'}" stroke="var(--bg)" stroke-width="2"><title>${esc(p.n)}: ${nf(p.x,1)}%, ${nf(p.y,2)}×</title></circle><text x="${X(p.x)+(lf?-11:11)}" y="${Y(p.y)+4}" font-size="13" font-weight="${s?800:500}" text-anchor="${lf?'end':'start'}" fill="var(--ink)">${esc(p.n)} ${nf(p.y,pe?1:2)}×</text>`});
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=g};svg._d()}
function intrinsic(b,st,V,ins,YL){
 const bank=isBank(cur);
 $('ivH').textContent=ins?'Intrinsic valuation: projected embedded value × target P/EV':'Intrinsic valuation: projected EPS × target P/E';
 $('ivsub').textContent=ins?'Life insurers are valued on embedded value (the present value of in-force profits plus net worth), not on accounting profit. Roll EV forward at your assumed growth (close to operating RoEV) and apply a P/EV multiple. Every white cell can be edited, edits are remembered in this browser, and Reset returns to my starting assumptions.':(bank?'No DCF for banks. ':seg2txt(b.seg))+'Start from FY27 EPS, grow it for two more years, and apply a P/E to the chosen year’s EPS. Every white cell can be edited, edits are remembered in this browser, and Reset returns to my starting assumptions.';
 $('vy').innerHTML=YL.map((l,i)=>`<option value="${i}" ${i===st.y?'selected':''}>${l}${i===1?' (about 12 months forward)':''}</option>`).join('');
 const an=ins?[['EV per share',rs(b.evps),'Sep 2026'+(b.kp.stake?', look-through':'')],['P/EV now',nf(b.pev,2)+'×','sector median '+nf(SA.ins.mv,2)+'×'],['Operating RoEV',ok(b.kp.roev)?pc(b.kp.roev,1):'n/a',ok(b.kp.roev)?'reported':NA],['VNB margin',ok(b.kp.vnbm)?pc(b.kp.vnbm,1):'n/a','H1 FY27'],['P/E now',nf(b.pe,1)+'×','accounting profit, for reference']]
  :[['FY26 EPS',rs(b.pl.eps[6],2),'reported'],['TTM EPS',rs(b.ttmEps,2),'to Sep 2026'],['H1 FY27 × 2',ok(b.h1)?rs(b.h1*2,2):'n/a','simple run-rate'],['P/E now',nf(b.pe,1)+'×','5-yr median '+nf(b.med5,1)+'×'],['Book value',rs(b.bv),'P/B now '+nf(b.pb,2)+'×']];
 $('anch').innerHTML=an.map(([a,v,s])=>`<div class="tile"><em>${a}</em><strong>${v}</strong><small>${esc(s)}</small></div>`).join('');
 const sc=['bear','base','bull'],SN=['Bear','Base','Bull'];
 const inp=(s,f,stp)=>`<input type="number" step="${stp}" data-s="${s}" data-f="${f}" value="${st.v[s][f]}" aria-label="${s} ${f}">`;
 const L=ins?['EV per share, Mar 2027E ₹','EV growth FY28 %','EV growth FY29 %','Target P/EV ×','Mar 2027E / 2028E / 2029E EV per share ₹']:['FY27E EPS ₹','EPS growth FY28 %','EPS growth FY29 %','Target P/E ×','FY27E / FY28E / FY29E EPS ₹'];
 $('vT').innerHTML=`<thead><tr><th>Assumption</th>${SN.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>
 <tr><td>${L[0]}</td>${sc.map(s=>`<td>${inp(s,'e',ins?5:0.5)}</td>`).join('')}</tr>
 <tr><td>${L[1]}</td>${sc.map(s=>`<td>${inp(s,'g1',1)}</td>`).join('')}</tr>
 <tr><td>${L[2]}</td>${sc.map(s=>`<td>${inp(s,'g2',1)}</td>`).join('')}</tr>
 <tr><td>${L[3]}</td>${sc.map(s=>`<td>${inp(s,'pe',ins?0.05:0.5)}</td>`).join('')}</tr>
 <tr><td>Probability %</td>${sc.map((s,i)=>`<td><input type="number" step="5" data-w="${i}" value="${st.w[i]}" aria-label="${s} probability"></td>`).join('')}</tr>
 <tr class="hl"><td>${L[4]}</td>${sc.map(s=>`<td>${V[s].e.map(v=>nf(v,v<10?2:v<1000?1:0)).join(' / ')}</td>`).join('')}</tr>
 ${ins?`<tr><td>Implied P/E on TTM EPS</td>${sc.map(s=>`<td>${nf(V[s].tp/b.ttmEps,1)}×</td>`).join('')}</tr>`:`<tr><td>Projected book value / share ₹</td>${sc.map(s=>`<td>${nf(V[s].bvY,V[s].bvY<100?1:0)}</td>`).join('')}</tr><tr><td>Implied P/B at target</td>${sc.map(s=>`<td>${nf(V[s].tp/V[s].bvY,2)}×</td>`).join('')}</tr>`}</tbody>`;
 $('vT').querySelectorAll('input').forEach(el=>el.onchange=()=>{const v=parseFloat(el.value);if(!isFinite(v))return;if(el.dataset.w!=null)st.w[+el.dataset.w]=v;else st.v[el.dataset.s][el.dataset.f]=v;store();render()});
 $('scen').innerHTML=sc.map((s,i)=>`<div class="sc ${s}"><em>${SN[i]} case</em><strong>${rs(V[s].tp)}</strong><small>${sg(V[s].up)} vs ${rs(b.price,b.price<100?2:0)} · ${nf(st.v[s].pe,ins?2:1)}× ${YL[st.y]} ₹${nf(V[s].eY,V[s].eY<10?2:1)}</small></div>`).join('');
 const pts=[['Bear',V.bear.tp,'var(--dn)'],['Base',V.base.tp,'#b8930a'],['Bull',V.bull.tp,'var(--up)'],['Weighted',V.w,'var(--acc)'],['Price',b.price,'var(--ink)']];
 const lo=Math.min(...pts.map(p=>p[1]))*.92,hi=Math.max(...pts.map(p=>p[1]))*1.05,X=v=>(v-lo)/(hi-lo)*100;
 $('rng').innerHTML=`<div class="ln" style="left:${X(Math.min(V.bear.tp,V.bull.tp))}%;width:${Math.abs(X(V.bull.tp)-X(V.bear.tp))}%"></div>`+pts.slice().sort((a,b)=>a[1]-b[1]).map(([l,v,c],i)=>`<div class="pt" style="left:${X(v)}%;background:${c}"></div><div class="lb ${i%2?'d':''}" style="left:${X(v)}%">${l} ${rs(v)}</div>`).join('');
 const NOTE={KOTAKBANK:' Standalone EPS leaves out the listed and unlisted subsidiaries, so the target multiple implicitly includes their value; a sum-of-the-parts view would separate them.',ICICIBANK:' Standalone EPS leaves out the listed and unlisted subsidiaries, so the target multiple implicitly includes their value; a sum-of-the-parts view would separate them.',INDUSINDBK:' Earnings are recovering from a very low base, so growth rates are high and the result is sensitive to the FY27 EPS you assume.',SBIN:' SBI’s standalone EPS leaves out SBI Life, SBI Card and SBI Funds, and Q2 FY27 included a one-off ₹7,288 cr gain, so my FY27E uses a lower, normalised figure.',YESBANK:' The ₹8,415 cr AT-1 ruling could hit book value and earnings if the bank has to restore the bonds. The bear case is where that risk belongs.',RBLBANK:' The 2026 Emirates NBD share issue raised the share count about 2.5 times, so FY26 and older EPS are on the smaller pre-issue base.',BANKBARODA:' Q1 and Q2 FY27 both carried treasury swings (a loss, then an NSE stake gain), so H1 × 2 is a noisy anchor.',INDIANB:' Q2 FY27 profit includes a ₹1,387 cr NSE listing gain, offset by a ₹1,500 cr extra ECL provision.',CANBK:' New expected-credit-loss provisioning of ₹10,000 to 12,000 cr over one to two years is a headwind for FY28 EPS.',BANKINDIA:' ECL provisioning starts in Q3 FY27 and is front-loaded over four years.',
 MUTHOOTFIN:' Gold-loan profits more than doubled in FY26 on the gold-price rally; a sharp fall in gold prices would cut both growth and margins, so I start with only 12% growth.',MOTILALOFS:' Reported profit swings with mark-to-market gains on the firm’s own investments (two loss quarters in the last eight), so TTM EPS is a noisy anchor.',ANGELONE:' Broking earnings are exposed to SEBI’s F&O rule changes, which hit FY26 profit.',BSE:' Most of the growth comes from Sensex options; any change to expiry-day or F&O rules is the main risk.',MCX:' Volumes ride on bullion and energy volatility; FY24 profit was depressed by a one-off technology-vendor cost, which is why the 5-year P/E history has gaps.',LICI:' My base P/EV is today’s multiple, not the peer median: LIC is mostly participating business with lower margins and government ownership, so it has always traded at a deep discount to private insurers.',MFSL:' MFSL is a holding company: P/E is meaningless (₹264×) because only its share of Axis Max Life’s accounting profit shows up. The look-through EV ignores holding-company cash, debt and any holdco discount.',ICICIPRULI:' Screener had no quarterly or shareholding data for this company, so the run-rate anchor and shareholding are n/a.',KFINTECH:' Management guided only ~10% PAT growth for FY27, so I start with 12%.',CDSL:' Revenue tracks new demat openings and market activity, so earnings are cyclical.'};
 const basis=ins?'EV per share is rolled forward from the Sep 2026 EV.':bank?`Book value is rolled forward from March 2026 using FY26’s ${nf(b.pl.dpo[6],0)}% payout.`:`Starting multiples are the own 5-year median P/E, kept within 75% to 110% of today’s; FY27E EPS grows TTM EPS by half a year of the assumed growth.`;
 $('vnote').textContent=`Probability-weighted target ${rs(V.w)} (${sg((V.w/b.price-1)*100)}). ${basis}`+(NOTE[cur]||'');
}
function seg2txt(s){return{nbfc:'NBFCs are lenders, so like banks they are valued on earnings and book rather than cash flows. ',cap:'Asset managers and brokers are asset-light and pay out most profit, so an earnings multiple is the standard method. ',infra:'Exchanges, depositories and registrars are near-monopolies with high returns, so an earnings multiple is the standard method. '}[s]||''}
function backtest(b,seg){
 const def=SEC[seg].m==='pe'?'pe':'pb';if(!btm||!(btm in{pe:1,pb:1}))btm=def;
 $('btctl').innerHTML=[['pb','P/B'],['pe','P/E']].map(([k,l])=>`<button type="button" data-k="${k}" class="${btm===k?'on':''}">${l}</button>`).join('');
 $('btctl').querySelectorAll('button').forEach(x=>x.onclick=()=>{btm=x.dataset.k;render()});
 const S=btm==='pe'?b.peS:b.pbS,now=S[71],px=PX[cur],band=.1,hits=[];
 for(let i=0;i+12<=71;i++){const v=S[i];if(!ok(v)||!ok(now)||!ok(px[i])||!ok(px[i+12]))continue;if(Math.abs(v/now-1)<=band)hits.push([i,(px[i+12]/px[i]-1)*100])}
 const all=[];for(let i=0;i+12<=71;i++)if(ok(px[i])&&ok(px[i+12]))all.push((px[i+12]/px[i]-1)*100);
 const lbl=btm==='pe'?'P/E':'P/B',f=v=>nf(v,btm==='pe'?1:2)+'×';
 if(!ok(now)){$('btsum').innerHTML='<p class="cap">Today’s '+lbl+' is n/a, so there is nothing to match.</p>';chart($('cBt'),[],[{v:[]}]);return}
 const r=hits.map(h=>h[1]),m=med(r),pos=r.length?r.filter(v=>v>0).length/r.length*100:null;
 $('btsum').innerHTML=`<div class="tiles">${[['Today’s '+lbl,f(now),'within ±10% counts as similar'],['Similar months',String(hits.length),'out of '+all.length+' with a 12-month result'],['Median 12-month return',sg(m),'after those months'],['Positive outcomes',ok(pos)?nf(pos,0)+'%':'n/a','of those months'],['Best · worst',r.length?sg(Math.max(...r),0)+' · '+sg(Math.min(...r),0):'n/a','12 months later'],['All months, median',sg(med(all)),'unconditional baseline']].map(([a,v,s])=>`<div class="tile"><em>${a}</em><strong>${v}</strong><small>${esc(s)}</small></div>`).join('')}</div>`;
 const labs=hits.map(h=>MONTHS[h[0]]);
 chart($('cBt'),labs.length?labs:['none'],[{v:labs.length?r:[null]}],{bars:1,zero:1,f:v=>sg(v,1),extra:i=>hits[i]?' · '+lbl+' then '+f(S[hits[i][0]]):''});
 $('btcap').textContent=hits.length<4?'Too few similar months for a meaningful read; treat this as anecdotal.':'Each bar is the price return in the 12 months after a month when '+lbl+' was within 10% of today’s. Windows overlap and the history only starts in 2021, so this is a sanity check, not a forecast.';
}
function surprise(seg){
 const SN=SEC[seg].n,ST=inSeg(seg),LQ=ESQ[ESQ.length-1];
 const sp=r=>r&&ok(r.e)&&r.e?(r.a/r.e-1)*100:null;
 const vd=r=>{if(!r)return null;const v=sp(r);if(v==null)return r.v||null;return v>2?'beat':v<-2?'miss':'in'};
 const VL={beat:['Beat','up'],miss:['Miss','dn'],in:['In line','nt']};
 const pill=k=>k?`<span class="pill ${VL[k][1]}">${VL[k][0]}</span>`:'<span class="flag">no estimate</span>';
 const src=r=>{const l=ESRC[r.s]||r.s;return r.u?`<a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(l)}</a>`:esc(l)};
 const MN={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
 const rdate=(t,q,r)=>r&&r.d?r.d:(q===LQ&&B[t].kp&&/\d+ \w{3} \d{4}/.test(B[t].kp.rd||'')?B[t].kp.rd:null);
 const b=B[cur],E=ES[cur]||{},mine=ESQ.filter(q=>E[q]);
 $('essub').textContent=`How reported results compared with what analysts expected going in. ${b.name} is set against other ${seg==='ins'?'life insurers':/^[A-Z][a-z]/.test(SN)?SN[0].toLowerCase()+SN.slice(1):SN} only; the sector table at right is the one cross-sector view.`;
 // company tiles
 const tl=mine.slice().reverse().map(q=>{const r=E[q],v=sp(r),k=vd(r);return `<div class="tile"><em>${q} ${esc(r.m)} vs estimate</em><strong class="${cls(v)}">${v==null?VL[k][0]:sg(v)}</strong> ${v==null?'':pill(k)}<small>${rs(r.a,0)} cr actual${ok(r.e)?' vs '+rs(r.e,0)+' cr expected':''}. ${src(r)}${r.n?'. '+esc(r.n):''}</small></div>`});
 const ks=mine.map(q=>vd(E[q])).filter(Boolean),nb=ks.filter(k=>k==='beat').length,nm=ks.filter(k=>k==='miss').length,ni=ks.filter(k=>k==='in').length;
 if(mine.length){const av=avg(mine.map(q=>sp(E[q])));tl.push(`<div class="tile"><em>Track record, ${mine.length} quarter${mine.length>1?'s':''}</em><strong style="font-size:18px">${nb} beat${nb===1?'':'s'} · ${ni} in line · ${nm} miss${nm===1?'':'es'}</strong><small>${ok(av)?'Average surprise '+sg(av)+'. ':''}Quarters without a published estimate aren’t counted.</small></div>`)}
 else tl.push(`<div class="tile"><em>${LQ} vs estimate</em><strong>n/a</strong><small>I couldn’t find a published pre-result estimate for ${esc(b.name)} (no consensus poll, and no broker note giving a number). Sector peers are below.</small></div>`);
 $('esTiles').innerHTML=tl.join('');
 // sector bars, latest quarter
 const lst=ST.map(t=>[t,sp((ES[t]||{})[LQ]),vd((ES[t]||{})[LQ])]);
 const sc=lst.filter(x=>ok(x[1])).sort((a,b)=>b[1]-a[1]),un=lst.filter(x=>!ok(x[1]));
 const CAP=30,mx=Math.min(Math.max(...sc.map(x=>Math.abs(x[1])),5),CAP);
 $('esH').textContent=`${LQ} surprise, ${SN}`;
 $('esBars').innerHTML=sc.map(([t,v])=>{const w=Math.min(Math.abs(v),mx)/mx*50;return `<div class="row dv" style="grid-template-columns:7.5em minmax(0,1fr) 5em"><span style="font-size:14px;${t===cur?'font-weight:800':''}">${esc(B[t].short)}</span><div class="bar dvb"><i style="${v>=0?'left:50%':'right:50%'};width:${w}%;background:${v>=0?'var(--up)':'var(--dn)'}"></i></div><span class="v ${cls(v)}">${Math.abs(v)>mx?(v>0?'>':'<')+' ':''}${sg(v)}</span></div>`}).join('')+un.map(([t,,k])=>`<div class="row dv" style="grid-template-columns:7.5em minmax(0,1fr) 5em"><span style="font-size:14px;${t===cur?'font-weight:800':''}">${esc(B[t].short)}</span><div class="bar dvb"></div><span class="v" style="font-weight:600;color:var(--mut);font-size:13px">${k?VL[k][0]:'no est.'}</span></div>`).join('');
 const big=sc.filter(x=>Math.abs(x[1])>mx);
 $('esCap').textContent=`Actual against estimate, sorted from biggest beat to biggest miss.${big.length?' Bars are capped at ±'+nf(mx,0)+'%; the label shows the full figure.':''}${un.length?' Companies at the bottom had no published estimate to score against.':''}`;
 // sector summary
 $('esSH').textContent=`Beat rate by sector, ${LQ}`;
 $('esSec').innerHTML=`<thead><tr><th>Sector</th><th>Covered</th><th>Beats</th><th>In line</th><th>Misses</th><th>Median surprise</th></tr></thead><tbody>${ORDER.map(s=>{const ts=inSeg(s),rs_=ts.map(t=>(ES[t]||{})[LQ]).filter(Boolean),k=rs_.map(vd).filter(Boolean),m=med(rs_.map(sp));return `<tr class="${s===seg?'sel':''}"><td>${SEC[s].n}</td><td>${k.length} of ${ts.length}</td><td>${k.filter(x=>x==='beat').length}</td><td>${k.filter(x=>x==='in').length}</td><td>${k.filter(x=>x==='miss').length}</td><td class="${cls(m)}">${sg(m)}</td></tr>`}).join('')}</tbody>`;
 // detail table
 $('esTH').textContent=`Results against estimates, ${SN}`;
 const rows=ST.flatMap(t=>{const e=ES[t]||{},qs=ESQ.filter(q=>e[q]).reverse();return qs.length?qs.map(q=>[t,q,e[q]]):[[t,LQ,null]]});
 $('esT').innerHTML=`<thead><tr><th>Company</th><th>Quarter</th><th>Results</th><th>Metric</th><th>Estimate ₹cr</th><th>Actual ₹cr</th><th>Surprise</th><th>Verdict</th><th style="text-align:left">Source</th></tr></thead><tbody>${rows.map(([t,q,r])=>{const v=sp(r),d=rdate(t,q,r);return `<tr class="${t===cur?'sel':''}"><td>${esc(B[t].short)}</td><td>${q}</td><td>${d?esc(d):'–'}</td><td>${r?esc(r.m):'–'}</td><td>${r&&ok(r.e)?nf(r.e):'–'}</td><td>${r?nf(r.a):'–'}</td><td class="${cls(v)}">${v==null?'–':sg(v)}</td><td>${pill(vd(r))}</td><td style="font-size:13px;min-width:16em;text-align:left">${r?src(r)+(r.n?`<br><span style="color:var(--mut)">${esc(r.n)}</span>`:''):'<span style="color:var(--mut)">No published estimate found</span>'}</td></tr>`}).join('')}</tbody>`;
}
function pulse(seg){
 const SN=SEC[seg].n,ST=inSeg(seg);
 const hm=v=>{if(!ok(v))return'';const a=Math.min(Math.abs(v)/25,1)*.55+.08;return `background:${v>=0?`rgba(11,122,62,${a})`:`rgba(192,51,43,${a})`}`};
 $('rot').innerHTML=`<thead><tr><th>Sector</th><th>1M</th><th>3M</th><th>6M</th><th>1Y</th><th>${'Valuation'}</th></tr></thead><tbody>${ORDER.map(s=>{const a=SA[s];return `<tr class="${s===seg?'sel':''}"><td><button type="button" class="lnk" data-s="${s}">${SEC[s].n}</button></td>${['r1','r3','r6','r12'].map(k=>`<td style="${hm(a[k])}">${sg(a[k])}</td>`).join('')}<td>${nf(a.mv,2)}× ${MLAB[SEC[s].m].replace('median ','')}</td></tr>`}).join('')}</tbody>`;
 $('rot').querySelectorAll('button.lnk').forEach(x=>x.onclick=()=>go(SA[x.dataset.s].top));
 const lst=ST.map(t=>[t,B[t].r1]).filter(x=>ok(x[1])).sort((a,b)=>b[1]-a[1]),mx=Math.max(...lst.map(x=>Math.abs(x[1])),1);
 $('ll').innerHTML=`<h3>Leaders and laggards, ${esc(SN)}, last month</h3><div class="rows" style="margin-top:8px">${lst.map(([t,v])=>`<div class="row dv" style="grid-template-columns:7.5em minmax(0,1fr) 4.5em"><span style="font-size:14px;${t===cur?'font-weight:800':''}">${esc(B[t].short)}</span><div class="bar dvb"><i style="${v>=0?'left:50%':'right:50%'};width:${Math.abs(v)/mx*50}%;background:${v>=0?'var(--up)':'var(--dn)'}"></i></div><span class="v ${cls(v)}">${sg(v)}</span></div>`).join('')}</div><p class="cap">Latest price against the November 2026 month-end close.${ST.some(t=>!ok(B[t].r1))?' Stocks with no November close are left out.':''}</p>`;
 $('tech').innerHTML=`<thead><tr><th>Company</th><th>Price</th><th>52w high</th><th>Off high</th><th>52w low</th><th>Above low</th><th>10-mo avg</th><th>vs avg</th><th>1Y</th>${ST.some(t=>B[t].day)?'<th>1D</th><th>Delivery</th>':''}</tr></thead><tbody>${ST.map(t=>{const x=B[t],oh=(x.price/x.hi-1)*100,al=(x.price/x.lo-1)*100,va=x.sma?(x.price/x.sma-1)*100:null,hasD=ST.some(u=>B[u].day);return `<tr class="${t===cur?'sel':''}"><td>${esc(x.short)}</td><td>${rs(x.price,x.price<100?2:0)}</td><td>${rs(x.hi)}</td><td class="${cls(oh)}">${sg(oh)}</td><td>${rs(x.lo)}</td><td>${sg(al)}</td><td>${x.sma?rs(x.sma):'n/a'}</td><td>${va==null?'n/a':`<span class="pill ${va>=0?'up':'dn'}">${va>=0?'▲ above':'▼ below'}</span>`}</td><td class="${cls(x.r12)}">${sg(x.r12)}</td>${hasD?`<td class="${cls(x.day?x.day[0]:null)}">${x.day?sg(x.day[0],2):'n/a'}</td><td>${x.day&&ok(x.day[1])?pc(x.day[1],0):'n/a'}</td>`:''}</tr>`}).join('')}</tbody>`;
 // calendar
 const MN={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
 const pd=s=>{const m=/(\d+) (\w{3})\w* (\d{4})/.exec(s||'');return m?new Date(+m[3],MN[m[2]],+m[1]):null};
 const rows=ORDER.flatMap(s=>inSeg(s)).map(t=>{const x=B[t],d=pd(x.kp&&x.kp.rd),e=d?new Date(d.getTime()+91*864e5):null;return{t,x,d,e}}).sort((a,b)=>(a.e?a.e:new Date(2027,0,20))-(b.e?b.e:new Date(2027,0,20)));
 const fd=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
 $('cal').innerHTML=`<thead><tr><th>Company</th><th>Sector</th><th>Q2 FY27 results</th><th>Q3 FY27 expected</th></tr></thead><tbody>${rows.map(({t,x,d,e})=>`<tr class="${x.seg===seg?'sel':''}"><td>${esc(x.short)}</td><td>${SEC[x.seg].n}</td><td>${d?fd(d):'n/a'}</td><td>${e?'around '+fd(e)+' '+flag('est.'):'mid-Jan to early Feb 2027 '+flag('est.')}</td></tr>`).join('')}</tbody>`;
}

// ---------- events ----------
['ke','gl','rs'].forEach(i=>$(i).addEventListener('change',()=>{const st=vs(cur),v=parseFloat($(i).value);if(!isFinite(v))return;st[{ke:'ke',gl:'g',rs:'rs'}[i]]=v;store();render()}));
$('vy').onchange=()=>{vs(cur).y=+$('vy').value;store();render()};
$('rst').onclick=()=>{delete saved[cur];store();render()};
$('dl').innerHTML=T.map(t=>`<option value="${t}">${esc(B[t].name)} (${SEC[B[t].seg].n})</option>`).join('');
function find(s){s=s.trim().toLowerCase().replace(/\.(ns|bo)$/,'');if(!s)return null;for(const t of T){if(t.toLowerCase()===s||B[t].alias.includes(s))return t}for(const t of T){if(B[t].name.toLowerCase().includes(s)||t.toLowerCase().startsWith(s))return t}return null}
function go(t){cur=t;$('msg').textContent='';try{history.replaceState(null,'','#'+t.toLowerCase())}catch(e){location.hash=t.toLowerCase()}render()}
$('f').addEventListener('submit',e=>{e.preventDefault();const t=find($('q').value);if(t){go(t);$('q').value=''}else $('msg').textContent='That one isn’t covered yet. This version has '+T.length+' companies across '+ORDER.length+' sectors.'});
const TH='bfsiskin';const applySkin=m=>{if(m==='light')document.documentElement.dataset.skin='light';else delete document.documentElement.dataset.skin;$('thm').textContent=m==='light'?'Theme: light':'Theme: navy';$('thm').dataset.m=m};
let tm='navy';try{tm=localStorage.getItem(TH)||'navy'}catch(e){}
applySkin(tm);
$('thm').onclick=()=>{const n=$('thm').dataset.m==='light'?'navy':'light';applySkin(n);try{localStorage.setItem(TH,n)}catch(e){}};
const fromHash=()=>{const h=location.hash.slice(1).toUpperCase();if(B[h]&&h!==cur){cur=h;render()}};
window.addEventListener('hashchange',fromHash);
const h0=location.hash.slice(1).toUpperCase();if(B[h0])cur=h0;
topStrip();render();
}
