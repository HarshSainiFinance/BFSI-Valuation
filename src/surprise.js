// Earnings surprise data: reported profit (or VNB for life insurers) against a published pre-result estimate.
// a = actual, e = estimate (both ₹ crore, as given by the source), s = source label, u = source link,
// d = results date if the source states it, n = note, v = verdict when the source gives one but no number.
// Add a new quarter by appending its label to ESQ and adding entries under that label.
const ESQ=["Q1 FY27","Q2 FY27"];
const ESRC={
 PL:"Prabhudas Lilladher (PL) estimate",
 LSEG:"LSEG consensus (Reuters)",
 BBG:"Bloomberg consensus",
 CNBC:"CNBC-TV18 poll"
};
const ES={
HDFCBANK:{"Q2 FY27":{m:"PAT",a:19510,e:19918,s:"BBG",d:"17 Oct 2026",u:"https://www.business-standard.com/amp/industry/banking/banks-set-for-healthy-q2-profit-growth-as-fcnr-b-inflows-weigh-on-margins-126100901123_1.html",n:"Higher provisions; profit up 12.6% excluding treasury gains."}},
ICICIBANK:{"Q2 FY27":{m:"PAT",a:14843,e:14251,s:"LSEG",d:"17 Oct 2026",u:"https://www.niftytrader.in/markets/icici-bank-q2-fy27-results-profit-loan-growth/"}},
KOTAKBANK:{"Q2 FY27":{m:"PAT",a:4211,e:4104,s:"LSEG",d:"24 Oct 2026",u:"https://www.nst.com.my/amp/business/corporate/2026/10/1563048/indias-kotak-bank-q2-profit-rises-29pct-beats-estimates"}},
AXISBANK:{"Q2 FY27":{m:"PAT",a:7003,e:7132,s:"CNBC",d:"17 Oct 2026",u:"https://www.niftytrader.in/markets/axis-bank-q2-fy27-results/"}},
INDUSINDBK:{
 "Q1 FY27":{m:"Core PAT",a:631,e:508,s:"PL",u:"https://plindia.com/ResReport/IIB-23-7-26-PL.pdf",n:"Core PAT, excluding one-offs."},
 "Q2 FY27":{m:"Core PAT",a:902,e:816,s:"PL",d:"23 Oct 2026",u:"https://plindia.com/ResReport/IIB-24-10-26-PL.pdf",n:"Core PAT. Reported PAT was ₹1,176 cr."}},
YESBANK:{"Q2 FY27":{m:"PAT",a:1080,e:971,s:"Average of Kotak Inst. Eq., JM Financial and Anand Rathi",u:"https://www.businesstoday.in/markets/stocks/story/yes-bank-q2-results-check-previews-key-expectations-concall-dates-time-fresh-price-targets-562125-2026-10-16",n:"Estimates ranged from ₹900 cr to ₹1,088 cr."}},
FEDERALBNK:{"Q2 FY27":{m:"Core PAT",a:1211,e:1269,s:"PL",u:"https://plindia.com/ResReport/FB-17-10-26-PL.pdf",n:"Core PAT. Reported PAT was ₹1,386 cr; PL gave no reported-PAT estimate."}},
BANDHANBNK:{"Q2 FY27":{m:"PAT",a:622,e:540,s:"Zee Business estimate",u:"https://www.multibagg.ai/market-pulse/articles/bandhan-bank-q2-results-preview-cmvrzmrh300682lpu4p3vxdbl"}},
RBLBANK:{"Q2 FY27":{m:"PAT",a:482,e:479,s:"BBG",d:"12 Oct 2026",u:"https://www.businesstoday.in/markets/stocks/story/hcl-tech-rbl-bank-icici-pru-amc-q2-results-today-earnings-preview-560909-2026-10-12",n:"MOFSL expected ₹520 cr and Nuvama ₹419 cr."}},
SBIN:{"Q2 FY27":{m:"PAT",a:23038,e:22621,s:"Bloomberg consensus (26 analysts)",d:"3 Nov 2026",u:"https://www.businesstoday.in/markets/stocks/story/sbi-shares-gain-ahead-of-q2-results-key-expectations-earnings-preview-565351-2026-11-03",n:"Includes a ₹7,288 cr exceptional gain. PL put core PAT 7.6% above its estimate."}},
BANKBARODA:{
 "Q1 FY27":{m:"PAT",a:1278,e:3795,s:"PL",u:"https://plindia.com/ResReport/BOB-25-7-26-PL.pdf"},
 "Q2 FY27":{m:"PAT",a:6532,e:5449,s:"PL",u:"https://investmentguruindia.com/editorial/uploads/news-pdf/b0e90b58_BOB-31-10-26-PL.pdf",n:"Lifted by an NSE stake-sale gain. Core PAT was only 0.8% above PL’s estimate."}},
CANBK:{"Q2 FY27":{m:"PAT",a:5175,e:4724,s:"PL",u:"https://plindia.com/ResReport/CBK-15-10-26-PL.pdf",n:"Core PAT beat PL’s estimate by 26.6%."}},
UNIONBANK:{"Q2 FY27":{m:"PAT",a:5537,e:4920,s:"PL",u:"https://investmentguruindia.com/editorial/uploads/news-pdf/955b6e17_UNBK-20-10-26-PL.pdf",n:"Core PAT beat PL’s estimate by 17.8%."}},
INDIANB:{
 "Q1 FY27":{m:"PAT",a:3273,e:3225,s:"PL",u:"https://plindia.com/ResReport/INBK-14-7-26-PL.pdf"},
 "Q2 FY27":{m:"PAT",a:3462,e:3391,s:"PL",u:"https://plindia.com/ResReport/INBK-16-10-26-PL.pdf"}},
BAJFINANCE:{
 "Q1 FY27":{m:"PAT",a:6081,e:5833,s:"PL",u:"https://plindia.com/ResReport/BAF-31-7-26-PL.pdf"},
 "Q2 FY27":{m:"PAT",a:6367,e:6372,s:"PL",u:"https://investmentguruindia.com/editorial/uploads/news-pdf/18c2f556_BAF-20-10-26-PL.pdf"}},
SHRIRAMFIN:{"Q2 FY27":{m:"PAT",a:3677,e:3223,s:"PL",u:"https://plindia.com/ResReport/SHFL-24-10-26-PL.pdf"}},
CHOLAFIN:{
 "Q1 FY27":{m:"PAT",a:1654,e:1586,s:"PL",u:"https://www.plindia.com/ResReport/CIFC-29-7-26-PL.pdf"},
 "Q2 FY27":{m:"PAT",a:1630,e:1640,s:"PL",u:"https://plindia.com/ResReport/CIFC-30-10-26-PL.pdf"}},
MUTHOOTFIN:{"Q2 FY27":{m:"PAT (standalone)",a:2978,e:2950,s:"CNBC",u:"https://www.indiaipo.in/news/detail/muthoot-finance-q2-net-profit-rises-27-to-2978-crore-nii-up-34-beats-estimates"}},
LTF:{"Q2 FY27":{m:"PAT",a:973,e:null,v:"in",s:"Elara Securities (said “in line”, no figure)",u:"https://www.equitybulls.com/news/377282"}},
SBILIFE:{"Q2 FY27":{m:"VNB",a:1860,e:1723,s:"PL",u:"https://plindia.com/ResReport/SBILIFE-28-10-26-PL.pdf"}},
HDFCLIFE:{
 "Q1 FY27":{m:"VNB",a:879,e:839,s:"PL",u:"https://plindia.com/ResReport/HDFCLIFE-16-7-26-PL.pdf"},
 "Q2 FY27":{m:"VNB",a:1158,e:1090,s:"PL",u:"https://plindia.com/ResReport/HDFCLIFE-16-10-26-PL.pdf"}},
ICICIPRULI:{"Q2 FY27":{m:"VNB",a:712,e:670.6,s:"PL",u:"https://plindia.com/ResReport/IPRU-14-10-26-PL.pdf"}},
HDFCAMC:{"Q2 FY27":{m:"PAT",a:750,e:696,s:"PL",u:"https://plindia.com/ResReport/HDFCAMC-16-10-26-PL.pdf"}},
"NAM-INDIA":{"Q2 FY27":{m:"PAT",a:324,e:420,s:"PL",u:"https://investmentguruindia.com/editorial/uploads/news-pdf/c67888b6_NAM-23-10-26-PL.pdf",n:"Hit by a one-time regulatory payout. Core PAT was 0.6% above PL’s estimate."}},
MCX:{"Q2 FY27":{m:"PAT",a:455,e:529,s:"Motilal Oswal (MOFSL) estimate",u:"https://www.businesstoday.in/markets/stocks/story/mcx-shares-tumble-despite-130-yoy-growth-in-pat-heres-why-565564-2026-11-04",n:"MOFSL said PAT missed its estimate by 14%; the estimate shown is backed out from that. Shares fell up to 6.9% the next day."}}
};
