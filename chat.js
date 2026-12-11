/* 에듀테크 스탬프 팝업 · 대화형 추천(규칙·키워드 매칭, 외부 AI 없음)
 * 답은 data.js / intro.js(업체 소개)와 그날 부스 배정에 있는 내용만 사용.
 * 외부 챗봇 연결 자리: Store.config().chatUrl 이 있으면 상단에 링크 표시.
 */
(function(){
'use strict';
if(window.__expoChatInstalled)return;window.__expoChatInstalled=true;
const S=window.Store,B=window.EXPO_BASE;
if(!S||!B)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const X=()=>window.__expo||{};

/* ---------- 스타일 ---------- */
const css=`
.cx-entry{margin:12px 14px 12px;display:flex;align-items:center;gap:12px;width:calc(100% - 28px);text-align:left;background:var(--cream,#FFF8EE);color:var(--ink,#2B3566);border-radius:18px;padding:13px 14px;border:2px solid rgba(63,169,168,.55);box-shadow:0 5px 0 rgba(20,28,60,.28);font-family:inherit;cursor:pointer}
.cx-entry .ic{flex:none;width:42px;height:42px;border-radius:14px 14px 14px 4px;background:var(--teal,#3FA9A8);display:grid;place-items:center}
.cx-entry .ic i{display:block;width:5px;height:5px;border-radius:50%;background:#fff;box-shadow:-9px 0 0 #fff,9px 0 0 #fff}
.cx-entry .tx{flex:1;min-width:0}
.cx-entry .t{font-weight:800;font-size:16px;letter-spacing:-.3px;word-break:keep-all}
.cx-entry .s{font-size:12.5px;color:#6b7190;margin-top:2px;word-break:keep-all}
.cx-entry .go{flex:none;background:var(--coral2,#E57B73);color:#fff;font-weight:800;font-size:13px;padding:8px 12px;border-radius:999px;white-space:nowrap}
.cx-ov{position:fixed;inset:0;z-index:45;display:none;background:rgba(20,26,52,.55)}
.cx-ov.on{display:block}
.cx{position:absolute;left:50%;top:0;transform:translateX(-50%);width:100%;max-width:480px;height:100%;height:100dvh;display:flex;flex-direction:column;background:var(--cream,#FFF8EE);color:var(--ink,#2B3566);font-family:inherit;word-break:keep-all}
.cx *{box-sizing:border-box}
.cx-hd{flex:none;padding:12px 14px 10px;background:#fff;border-bottom:1.5px solid #ece4d6}
.cx-hd .r1{display:flex;align-items:center;gap:8px}
.cx-hd .ttl{flex:1;min-width:0;font-weight:800;font-size:17px;letter-spacing:-.3px}
.cx-hd .ttl small{display:block;font-weight:600;font-size:11.5px;color:#7c84a3;margin-top:1px}
.cx-x{flex:none;width:36px;height:36px;border-radius:50%;border:1.5px solid #dcd5c6;background:#fff;color:var(--ink,#2B3566);font-size:20px;line-height:1;cursor:pointer}
.cx-hd .r2{display:flex;align-items:center;gap:6px;margin-top:9px;flex-wrap:wrap}
.cx-day{padding:6px 12px;border-radius:999px;border:1.5px solid #d3d8ea;background:#fff;color:#5b648a;font-weight:800;font-size:12.5px;font-family:inherit;cursor:pointer}
.cx-day.on{background:var(--navy,#46558F);border-color:var(--navy,#46558F);color:#fff}
.cx-ext{margin-left:auto;font-size:12px;font-weight:800;color:var(--teal,#3FA9A8);text-decoration:none;border:1.5px solid var(--teal,#3FA9A8);border-radius:999px;padding:5px 10px}
.cx-log{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 12px 8px;display:flex;flex-direction:column;gap:10px}
.cx-m{max-width:92%;font-size:14.5px;line-height:1.5}
.cx-m.u{align-self:flex-end;background:var(--navy,#46558F);color:#fff;padding:9px 13px;border-radius:16px 16px 4px 16px;max-width:82%}
.cx-m.b{align-self:flex-start;width:92%}
.cx-m.b .say{background:#fff;border:1.5px solid #ece4d6;padding:10px 13px;border-radius:16px 16px 16px 4px;display:inline-block;max-width:100%}
.cx-m.b .say b{color:#c85a51}
.cx-cards{display:flex;flex-direction:column;gap:7px;margin-top:8px}
.cx-card{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:#fff;border:1.5px solid #dfe3f0;border-left:6px solid var(--teal,#3FA9A8);border-radius:13px;padding:9px 10px 9px 9px;color:var(--ink,#2B3566);font-family:inherit;cursor:pointer}
.cx-card.cons{border-left-color:var(--coral2,#E57B73);background:#fff7f5;border-color:#f3cfca}
.cx-card .cd{flex:none;min-width:44px;text-align:center;font:700 12px var(--mono,ui-monospace,monospace);background:#eef6f6;color:#2b7d7c;border-radius:8px;padding:6px 4px;margin-top:1px}
.cx-card.cons .cd{background:#fde6e3;color:#c85a51}
.cx-card .bd{flex:1;min-width:0}
.cx-card .sv{font-weight:800;font-size:16px;line-height:1.25;letter-spacing:-.4px}
.cx-card .co{font-size:12px;color:#6b7190;font-weight:700;margin-top:1px}
.cx-card .in{font-size:12.5px;color:#4b5375;margin-top:4px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cx-card .tg{display:inline-block;margin-top:5px;font-size:10.5px;font-weight:800;color:#5b648a;background:#f1f3fa;border-radius:999px;padding:2px 8px;margin-right:4px}
.cx-card .tg.c{color:#c85a51;background:#fde6e3}
.cx-card .ar{flex:none;align-self:center;color:#a3a9c0;font-size:18px}
.cx-lbl{font:700 10.5px var(--mono,ui-monospace,monospace);letter-spacing:.08em;color:#c85a51;margin:8px 2px 0}
.cx-note{font-size:12px;color:#7c84a3;margin:6px 2px 0}
.cx-act{margin-top:8px;display:flex;gap:6px;flex-wrap:wrap}
.cx-btn{border:1.5px solid var(--navy,#46558F);background:#fff;color:var(--navy,#46558F);font-weight:800;font-size:12.5px;border-radius:999px;padding:7px 12px;font-family:inherit;cursor:pointer}
.cx-dots{display:inline-flex;gap:4px;padding:12px 14px;background:#fff;border:1.5px solid #ece4d6;border-radius:16px 16px 16px 4px}
.cx-dots i{width:6px;height:6px;border-radius:50%;background:#b9bfd6;animation:cxb .9s infinite}
.cx-dots i:nth-child(2){animation-delay:.15s}.cx-dots i:nth-child(3){animation-delay:.3s}
@keyframes cxb{0%,60%,100%{transform:none;opacity:.5}30%{transform:translateY(-4px);opacity:1}}
.cx-chips{flex:none;display:flex;gap:6px;overflow-x:auto;padding:6px 12px 8px;scrollbar-width:none}
.cx-chips::-webkit-scrollbar{display:none}
.cx-chip{flex:none;border:1.5px solid #e3c9c5;background:#fff;color:#b9544b;font-weight:800;font-size:12.5px;border-radius:999px;padding:7px 12px;white-space:nowrap;font-family:inherit;cursor:pointer}
.cx-in{flex:none;display:flex;gap:8px;padding:8px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1.5px solid #ece4d6}
.cx-in input{flex:1;min-width:0;font-size:16px;font-family:inherit;color:var(--ink,#2B3566);border:1.5px solid #d3d8ea;border-radius:999px;padding:10px 14px;outline:none;background:#fbfaf6}
.cx-in input:focus{border-color:var(--teal,#3FA9A8)}
.cx-in button{flex:none;background:var(--coral2,#E57B73);color:#fff;font-weight:800;font-size:14px;border:0;border-radius:999px;padding:0 16px;font-family:inherit;cursor:pointer}
@media (max-height:660px){.cx-hd{padding:9px 12px 8px}.cx-hd .r2{margin-top:6px}.cx-card .in{-webkit-line-clamp:1}.cx-m{font-size:14px}}
`;
const st=document.createElement('style');st.id='cx-style';st.textContent=css;document.head.appendChild(st);

/* ---------- 데이터 도우미 ---------- */
const dates=B.dates||[];
const curDay=()=>X().day||(dates[0]&&dates[0].iso);
const dLabel=iso=>{const d=dates.find(x=>x.iso===iso);return d?`${d.label}(${d.dowKo})`:''};
const introOf=c=>{try{return (X().introOf?X().introOf(c):null)||{intro:'',features:[]}}catch(e){return {intro:'',features:[]}}};
const cleanCo=n=>String(n||'').replace(/\(주\)|㈜|주식회사|\(MSECM\)/g,'').trim();
const firstSentence=t=>{t=String(t||'').trim();const m=t.match(/^.*?[.!?。](?=\s|$)/);return (m?m[0]:t)};
const norm=s=>String(s||'').toLowerCase().replace(/[\s·,.\-_/()'"!?~:+]/g,'');
const textOf=c=>{const i=introOf(c);return [c.company,c.service,c.category,c.tag,i.intro,(i.features||[]).join(' '),i.target,i.subjects].join(' ')};
const boothsOf=day=>{try{return S.booths(day).filter(b=>b.c)}catch(e){return []}};

/* ---------- 사전 ---------- */
const LEVELS=[
 {k:'초등',ch:'초',re:/초등|초딩|초교|국민학교|초\s?[1-6]|[1-6]\s?학년/},
 {k:'중등',ch:'중',re:/중등|중학|중딩|중\s?[1-3](?!\d)|자유학기/},
 {k:'고등',ch:'고',re:/고등|고교|고딩|고\s?[1-3](?!\d)|특성화고|일반고|고3|수능/},
 {k:'특수',ch:'특수',re:/특수/},
 {k:'유치원',ch:'유',re:/유치원|유아|누리과정/}
];
const SUBJECTS=[
 {k:'국어',re:/국어|문학|작문|글쓰기/,tags:['독서'],txt:/국어/},
 {k:'영어',re:/영어|english|잉글리시|회화|영단어/i,tags:['영어'],txt:/영어/},
 {k:'수학',re:/(?<!특)수학|수포자|연산|math/i,tags:['수학'],txt:/수학/},
 {k:'과학',re:/과학|실험|물리|화학|생명과학|지구과학/,tags:['과학'],txt:/과학/},
 {k:'정보',re:/정보\s?(교과|수업|선생|쌤|과목)|정보과|^정보$|정보 /,tags:['정보·코딩'],txt:/정보/},
 {k:'음악',re:/음악|악기|합주|국악/,tags:['음악'],txt:/음악/},
 {k:'미술',re:/미술|그림|드로잉/,tags:[],txt:/미술|아트/},
 {k:'체육',re:/체육|운동|스포츠/,tags:[],txt:/체육/},
 {k:'사회',re:/사회\s?(교과|수업|과목)|역사|지리|도덕|한국사/,tags:[],txt:/사회과|역사|도덕/},
 {k:'기술·가정',re:/기술가정|기술·가정|기가|실과/,tags:[],txt:/기술|실과/}
];
const TOPICS=[
 {k:'평가·채점',re:/평가|채점|서술형|논술형|서논술|서·논술|수행|피드백|첨삭|루브릭/,tags:['평가'],kw:/채점|평가|피드백|첨삭|서술형|논술/,w:5},
 {k:'업무',re:/업무|생기부|생활기록부|세특|공문|행정|문서|한글\s?파일|hwp|가정통신문|일이 많|칼퇴|행발|교무/i,tags:['업무'],kw:/생활기록부|세특|업무|HWP|공문|문서/i,w:5},
 {k:'콘텐츠 제작',re:/콘텐츠|컨텐츠|영상|편집|디자인|ppt|발표 ?자료|자료 ?제작|수업 ?자료|이미지|포스터|카드뉴스|유튜브|자막|활동지|학습지/i,tags:['콘텐츠 제작'],kw:/영상|디자인|콘텐츠|이미지|자막|템플릿|자료 제작/,w:5},
 {k:'코딩·로봇',re:/코딩|로봇|피지컬|sw\b|소프트웨어|자율주행|프로그래밍|파이썬|블록|엔트리|ai ?교육|인공지능 ?교육/i,tags:['정보·코딩'],kw:/코딩|로봇|피지컬|자율주행|프로그래밍/,w:5},
 {k:'사회정서',re:/사회정서|sel\b|마음|정서|교우|친구 ?관계|관계|학폭|학교폭력|생활지도|학급 ?경영|감정|심리|왕따|따돌림/i,tags:['사회정서'],kw:/사회정서|정서|교우|마음|감정|관계/,w:5},
 {k:'독서·문해력',re:/독서|책|문해력|읽기|독후|독해|논술/,tags:['독서'],kw:/독서|문해력|읽기|독후/,w:5},
 {k:'기기·하드웨어',re:/전자칠판|칠판|기기|충전|보관함|마이크|음향|방송|녹화|하드웨어|장비|태블릿|크롬북|스마트 ?패드|캐비닛/,tags:['하드웨어'],kw:/전자칠판|충전|보관함|마이크|음향|녹화|캐비닛|기기 관리/,w:5},
 {k:'퀴즈·협업',re:/퀴즈|협업|모둠|게임|참여|골든벨|토론|발표 ?수업/,tags:['협업·퀴즈'],kw:/퀴즈|협업|모둠|토론|참여/,w:4},
 {k:'클라우드',re:/클라우드|구글|google|워크스페이스|workspace|애플|apple|아이패드|ipad|맥북|드라이브|클래스룸/i,tags:['클라우드'],kw:/Google|Apple|iPad|MacBook|클라우드|Workspace/i,w:4},
 {k:'맞춤형 수업',re:/코스웨어|맞춤형|개별화|진단|학습 ?관리|기초학력|수준별|보충|부진|ai ?튜터|튜터|자기주도|학습 ?분석|숙제|과제/i,tags:[],kw:/진단|맞춤|개별|수준별|튜터|학습 관리|코스웨어|과제/,cat:/교과 맞춤형/,w:3},
 {k:'AI 활용',re:/\bai\b|인공지능|챗gpt|gpt|생성형|챗봇/i,tags:[],kw:/AI|GPT|인공지능|챗봇/i,w:2}
];
const ALIAS=[[/아이패드/,'ipad'],[/맥북/,'macbook'],[/구글/,'google'],[/애플/,'apple'],[/어도비/,'adobe'],[/브루/,'vrew'],[/부기/,'bookie'],[/러니/,'learney'],[/클리포/,'clipo'],[/워크스페이스/,'workspace']];
const STOP=new Set(['초등','중등','고등','특수','유치원','유아','국어','영어','수학','과학','음악','미술','체육','사회','정보','초등학교','중학교','고등학교','뭐','뭘','무엇','어디','어떤','볼까','볼까요','추천','추천해','추천해줘','해줘','해주세요','알려줘','알려주세요','있어요','있나요','있어','있을까','있을까요','없나요','부스','업체','서비스','선생님','선생','교사','학교','우리','우리반','학생','학생들','아이들','수업','좋은','좋을까','좋을까요','하는','해주는','도와주는','도와줘','힘들어요','힘들어','너무','제가','저는','나는','요즘','관련','관련된','쓸만한','쓸','만한','것','거','게','곳','좀','이거','그거','가고','싶어요','싶어','보고','궁금해요','궁금','뭐가','뭐볼까','오늘','내일','여기','에듀테크','도구','프로그램','앱','어플','사이트','쓰는','쓸수','가르쳐요','가르치는','담당','담임','인데','인데요','이에요','예요','입니다','합니다','해요','어때요','어때','추천좀','뭐있어','뭐있어요','맞는','위한','대한','같은','많이','많아요','줄이고','줄여','줄여주는']);
const stripJosa=w=>w.replace(/(이에요|예요|입니다|인데요|인데|이랑|이나|에서|으로|에게|한테|부터|까지|처럼|이요|은요|는요|은|는|이|가|을|를|에|도|로|와|과|의|만|요)$/,'');

/* ---------- 해석 ---------- */
function parse(q){
  const p={q,level:null,subjects:[],topics:[],tokens:[],consult:false};
  for(const L of LEVELS)if(L.re.test(q)){p.level=L;break}
  SUBJECTS.forEach(s=>{if(s.re.test(q))p.subjects.push(s)});
  TOPICS.forEach(t=>{if(t.re.test(q))p.topics.push(t)});
  if(/상담 ?(코너|부스|존)|상담부스|1\s?:\s?1 ?상담|상담 ?받|B ?구역|B ?부스/.test(q))p.consult=true;
  let low=q.toLowerCase();ALIAS.forEach(([re,to])=>{if(re.test(low))low+=' '+to});
  p.tokens=[...new Set(low.split(/[^0-9a-z가-힣]+/).map(stripJosa).filter(w=>w.length>=2&&!STOP.has(w)))];
  return p;
}
function scoreBooth(b,p){
  const c=b.c,i=introOf(c),txt=textOf(c),low=txt.toLowerCase();let s=0,why=[];
  p.subjects.forEach(sb=>{let h=0;if(sb.tags.includes(c.tag))h=6;else if(sb.txt.test((i.subjects||'')+' '+c.category+' '+c.service))h=5;else if(sb.txt.test(i.intro||''))h=3;else if(/전 ?과목|전 ?교과/.test(i.subjects||'')||c.tag==='전과목')h=1.5;if(h){s+=h;if(h>=3)why.push(sb.k)}});
  p.topics.forEach(t=>{let h=0;if(t.tags.includes(c.tag))h+=t.w;if(t.cat&&t.cat.test(c.category))h+=2;if(t.kw&&t.kw.test(txt))h+=2;if(h){s+=h;if(h>=3)why.push(t.k)}});
  let th=0;p.tokens.forEach(w=>{if(low.includes(w))th+=(norm(c.service).includes(w)||norm(c.company).includes(w))?3:1.2});s+=Math.min(th,6);
  const sig=s;
  if(p.level&&i.target){if(String(i.target).includes(p.level.ch)||/교원|성인/.test(i.target))s+=2;else s=-99}
  if(p.consult&&b.type==='consult')s+=4;
  return {b,s,sig,why:[...new Set(why)]};
}
/* 업체명·서비스명 직접 언급 찾기 */
function nameKeys(c){
  const ks=new Set();const add=x=>{x=norm(x);if(x.length>=2)ks.add(x)};
  add(cleanCo(c.company));
  String(c.service||'').replace(/\(구 [^)]*\)/g,' ').split(/[,:+/()]| - |-(?=[가-힣A-Z])/).forEach(x=>{x=x.trim();if(x&&!/^(AI|초등|중등|고등|AI 수학 코스웨어)$/.test(x)){add(x);const y=x.replace(/\bAI\b/gi,' ').trim();if(y!==x)add(y);const f=y.split(/\s+/)[0];if(f&&norm(f).length>=3)add(f)}});
  return [...ks].filter(k=>!/^(ai|class|education|수업|수학|영어|독서|과학|초등|중등|고등|교실|토론용|다채널|기반|교육|스마트기기코딩로봇)$/.test(k));
}
function findNamed(q){
  const nq=norm(q);const out=[];
  S.companies().forEach(c=>{const ks=nameKeys(c);let best=0;ks.forEach(k=>{if(k.length>=3&&nq.includes(k))best=Math.max(best,k.length);else if(k.length===2&&nq.includes(k)&&nq.length<=6)best=Math.max(best,2)});if(best)out.push({c,best})});
  return out.sort((a,b)=>b.best-a.best).slice(0,4).map(x=>x.c);
}
function whereIs(cid){ /* 날짜별 배정 위치 */
  return dates.map(d=>({d,bs:(()=>{try{return S.booths(d.iso).filter(b=>b.cid===cid||(b.c&&b.c.id===cid))}catch(e){return []}})()})).filter(x=>x.bs.length);
}

/* 다른 날에 더 맞는 부스가 있는지 */
function otherDayHint(p,day,todayCount){
  const hasSignal=p.subjects.length||p.topics.length;let best=null;
  dates.filter(d=>d.iso!==day).forEach(d=>{const n=boothsOf(d.iso).map(b=>scoreBooth(b,p)).filter(r=>r.b.type==='demo'&&r.sig>=(hasSignal?4.5:3)&&r.s>0).length;if(n>todayCount&&(!best||n>best.n))best={d,n}});
  return best;
}
function unassignedHits(p){
  let placed=new Set();dates.forEach(d=>boothsOf(d.iso).forEach(b=>placed.add(b.c.id)));
  return S.companies().filter(c=>!placed.has(c.id)).map(c=>scoreBooth({c,code:'',type:'none'},p)).filter(r=>r.sig>=3).map(r=>r.b.c).slice(0,3);
}
/* ---------- 답 만들기 ---------- */
const STAFF='현장 운영진(블랙 티셔츠)에게 물어보세요.';
function cardHtml(b){
  const c=b.c,i=introOf(c),cons=b.type==='consult';
  return `<button class="cx-card ${cons?'cons':''}" data-code="${esc(b.code)}" data-day="${esc(b.day||curDay())}"><span class="cd">${esc(b.code)}</span><span class="bd"><div class="sv">${esc(c.service)}</div><div class="co">${esc(c.company)}</div>${i.intro?`<div class="in">${esc(firstSentence(i.intro))}</div>`:''}<span class="tg ${cons?'c':''}">${cons?'상담 코너':esc(c.tag)}</span>${i.target?`<span class="tg">${esc(i.target)}</span>`:''}</span><span class="ar">›</span></button>`;
}
function answer(q){
  const day=curDay(),dl=dLabel(day),bs=boothsOf(day);
  const raw=q.trim();
  /* 0) 인사·사용법 */
  if(/^(안녕|하이|hi|hello|ㅎㅇ|반가)/i.test(raw)||/뭐 ?할 ?수|어떻게 ?(써|사용)|사용법|도움말/.test(raw))
    return {say:'안녕하세요, 선생님. 학교급·교과·고민을 편하게 적어 주시면 <b>오늘 부스 중에서</b> 골라 드려요. 예: "중등 영어 말하기", "채점이 힘들어요", "A-8 어디예요?"'};
  /* 1) 부스 번호 직접 */
  const mc=raw.match(/(^|[^a-z])([ab])\s*[-–]?\s*0?(\d{1,2})(?!\d)/i);
  if(mc){const code=mc[2].toUpperCase()+'-'+(+mc[3]);const all=(()=>{try{return S.booths(day)}catch(e){return []}})();const b=all.find(x=>x.code===code);
    if(!b)return {say:`${esc(code)} 부스는 배치도에 없어요. 시연 부스는 A-1~A-28, 상담 코너는 B-1~B-6이에요.`};
    if(!b.c)return {say:`${dl} <b>${esc(code)}</b>는 아직 업체가 공개 전이에요. 정해지면 지도에 바로 보여요.`,acts:[['지도 보기','map']]};
    return {say:`${dl} <b>${esc(code)}</b>에는 이 업체가 있어요. 누르면 소개가 열려요.`,cards:[b]}}
  /* 2) 행사 기본 정보 (데이터에 있는 것만) */
  if(/언제|몇 ?시|시간|날짜|일정|며칠|기간/.test(raw)&&!/상담/.test(raw)&&raw.length<22)
    return {say:`${esc(B.event||'')}는 <b>${dates.map(d=>d.label+'('+d.dowKo+')').join(' ~ ')}</b> ${esc(B.time||'')}에 열려요. 그 밖의 세부 일정은 ${STAFF}`};
  if(/장소|어디서 ?(해|열|하)|행사장|컨벤션|전시장이 ?어디/.test(raw))
    return {say:`행사 장소는 <b>${esc(B.venue||'')}</b>이에요.`,acts:[['지도 보기','map']]};
  /* 3) 시설 */
  const facs=((B.floor&&B.floor.items)||[]).filter(i=>i.t==='fac').map(i=>i.label);
  const facQ=[[/화장실/,/화장실/],[/엘리베이터|엘베|승강기/,/엘리베이터/],[/출입구|입구|출구|나가는|들어가는/,/출입구|입구/],[/안내 ?(부스|데스크|소)|인포|안내는/,/안내 부스/],[/배치도/,/배치도/]];
  for(const [qre,lre] of facQ)if(qre.test(raw)){const hit=facs.filter(l=>lre.test(l));if(hit.length)return {say:`<b>${esc([...new Set(hit)].join(', '))}</b> 위치는 지도 탭의 '거리 지도'에 표시돼 있어요. 정확한 길은 ${STAFF}`,acts:[['지도 보기','map']]}}
  /* 4) 데이터에 없는 주제 */
  if(/주차|점심|식사|밥|도시락|식당|카페|커피|와이파이|wifi|흡연|물품 ?보관|짐|분실|출장|연수 ?(시간|학점|이수)|이수증|확인서|가격|비용|얼마|견적|할인|무료 ?체험|예산|구매|계약|경품|상품|선물|당첨|추첨|기념품|주최|담당자 ?(연락|번호)|전화번호|셔틀|버스 ?(정류|노선|타|시간)|시내버스|택시|교통편|대중교통/i.test(raw))
    return {say:`그건 제가 가진 부스 정보에 없어서 정확히 말씀드리기 어려워요. ${STAFF}`,chips:true};
  /* 5) 업체·서비스 이름 직접 */
  const named=findNamed(raw);
  const p=parse(raw);
  if(named.length&&!(p.subjects.length+p.topics.length>=2&&named.length>2)){
    const cards=[],notes=[];
    named.forEach(c=>{const w=whereIs(c.id);const today=w.find(x=>x.d.iso===day);
      if(today)today.bs.forEach(b=>cards.push(b));
      else if(w.length)notes.push(`<b>${esc(c.service)}</b>(${esc(cleanCo(c.company))})는 ${dl}에는 없고, ${w.map(x=>`${x.d.label}(${x.d.dowKo}) ${x.bs.map(b=>b.code).join('·')}`).join(', ')}에 있어요.`);
      else notes.push(`<b>${esc(c.service)}</b>(${esc(cleanCo(c.company))})는 참가 업체지만 아직 부스가 정해지지 않았어요. 상담 코너 공개를 기다려 주세요.`)});
    if(cards.length||notes.length){
      const other=named.filter(c=>!cards.some(b=>b.c.id===c.id)).flatMap(c=>whereIs(c.id).map(x=>x.d.iso));
      return {say:(cards.length?`${dl} 기준으로 찾았어요. 누르면 소개가 열려요.`:'')+(notes.length?(cards.length?'<br>':'')+notes.join('<br>'):''),cards,switchTo:!cards.length&&other.length?other[0]:null}}
  }
  /* 6) 상담 코너만 물음 */
  const consB=bs.filter(b=>b.type==='consult');
  if(p.consult&&!p.subjects.length&&!p.topics.length){
    if(!consB.length)return {say:`상담 코너 <b>B-1~B-6</b>은 ${dl} 업체가 아직 공개 전이에요. 시연 부스에 못 들어온 업체를 1:1로 만나는 자리이고, 위치는 지도 위쪽이에요.`,acts:[['지도 보기','map']]};
    return {say:`${dl} 상담 코너예요. 편하게 1:1로 물어볼 수 있어요.`,cards:consB.sort((a,b)=>+a.code.slice(2)-+b.code.slice(2))}}
  /* 7) 점수 추천 */
  if(!bs.length)return {say:`${dl} 부스 배정이 아직 올라오지 않았어요. ${STAFF}`};
  const hasSignal=p.subjects.length||p.topics.length;
  const ranked=bs.map(b=>scoreBooth(b,p)).sort((x,y)=>y.s-x.s||(+x.b.code.slice(2))-(+y.b.code.slice(2)));
  const topSig=Math.max(0,...ranked.map(r=>r.sig));
  const good=ranked.filter(r=>r.sig>=Math.max(hasSignal?3.5:2.4,topSig*0.6)&&r.s>0);
  const strongToday=ranked.filter(r=>r.b.type==='demo'&&r.sig>=4.5&&r.s>0).length;
  const od=(hasSignal||p.tokens.length)&&(!good.length||strongToday<3)?otherDayHint(p,day,good.length?strongToday:0):null;
  const un=(hasSignal||p.tokens.length)?unassignedHits(p):[];
  const unNote=un.length?`부스가 아직 정해지지 않은 참가 업체: ${un.map(c=>esc(c.service)+'('+esc(cleanCo(c.company))+')').join(', ')}`:'';
  if(!good.length){
    if(od)return {say:`${dl}에는 맞는 부스를 찾지 못했어요. <b>${od.d.label}(${od.d.dowKo})</b>에는 ${od.n}곳이 있어요.`,switchTo:od.d.iso,note:unNote};
    if(un.length)return {say:`${dl} 부스 중에는 찾지 못했어요. ${unNote}. 상담 코너 공개를 기다리시거나 ${STAFF}`};
    if(p.level&&!hasSignal){const lv=ranked.filter(r=>r.s>0&&r.b.type==='demo').slice(0,5).map(r=>r.b);
      if(lv.length)return {say:`<b>${p.level.k}</b> 선생님께 맞는 ${dl} 부스 중 몇 곳이에요. 교과나 고민을 한마디 더 알려 주시면 더 좁혀 드려요.`,cards:lv,chips:true}}
    if(p.level&&!hasSignal&&!od&&!un.length)return {say:`<b>${p.level.k}</b> 대상이라고 적힌 부스는 ${dl} 목록에서 찾지 못했어요. 교과나 고민(평가, 업무, 수업 자료 등)으로 물어봐 주시거나 ${STAFF}`,chips:true};
    if(p.subjects.length&&!p.topics.length)return {say:`<b>${esc(p.subjects.map(s=>s.k).join('·'))}</b> 전용 부스는 ${dl} 목록에서 찾지 못했어요. 다른 고민(평가, 업무, 수업 자료 등)으로 물어보시거나 ${STAFF}`,chips:true};
    return {say:`제가 가진 부스 정보로는 답을 찾지 못했어요. ${STAFF}<br>학교급·교과·고민을 넣어서 다시 물어보셔도 좋아요.`,chips:true};
  }
  const demo=good.filter(r=>r.b.type==='demo').slice(0,5).map(r=>r.b);
  const consPick=ranked.filter(r=>r.b.type==='consult'&&(r.sig>=2.4||(!demo.length&&r.s>0))).slice(0,p.consult?3:1).map(r=>r.b);
  const bits=[p.level&&p.level.k,...p.subjects.map(s=>s.k),...p.topics.map(t=>t.k)].filter(Boolean);
  let say=bits.length?`<b>${esc(bits.join(' · '))}</b> 기준으로 ${dl}에 볼 만한 곳이에요.`:`${dl} 부스 중 말씀하신 내용과 맞는 곳이에요.`;
  const subMiss=p.subjects.filter(sb=>!bs.some(b=>sb.tags.includes(b.c.tag)||sb.txt.test((introOf(b.c).subjects||'')+' '+b.c.category+' '+b.c.service)));
  let note='';
  if(subMiss.length)note=`${esc(subMiss.map(s=>s.k).join('·'))} 전용 부스는 이날 목록에 없어, 다른 조건에 맞는 곳을 골랐어요.`;
  if(!demo.length&&!consPick.length)return {say:`제가 가진 부스 정보로는 답을 찾지 못했어요. ${STAFF}`,chips:true};
  if(od)note=(note?note+' ':'')+`${od.d.label}(${od.d.dowKo})에는 맞는 부스가 더 많아요(${od.n}곳).`;
  if(unNote)note=(note?note+' ':'')+unNote;
  return {say,cards:demo,cons:consPick,switchTo:od?od.d.iso:null,note:note||(demo.length+consPick.length<3?'조건에 딱 맞는 곳만 골랐어요. 더 넓게 보려면 고민을 바꿔 물어봐 주세요.':'')};
}

/* ---------- 화면 ---------- */
let ov=null,log=null,inp=null,lastQ='',busy=false;
const CHIPS=['초등 수학 뭐 볼까','채점이 힘들어요','생기부 도와주는 것','코딩 로봇','수업 자료 만들기','학급 친구 관계','상담 코너는?'];
function build(){
  if(ov)return;
  ov=document.createElement('div');ov.className='cx-ov';ov.id='cxOv';
  ov.innerHTML=`<div class="cx" role="dialog" aria-label="대화형 부스 추천">
   <div class="cx-hd"><div class="r1"><div class="ttl">무엇이 궁금하세요?<small>오늘 부스 정보 안에서만 답해요</small></div><button class="cx-x" id="cxX" aria-label="닫기">×</button></div>
   <div class="r2" id="cxDays"></div></div>
   <div class="cx-log" id="cxLog"></div>
   <div class="cx-chips" id="cxChips">${CHIPS.map(c=>`<button class="cx-chip">${esc(c)}</button>`).join('')}</div>
   <form class="cx-in" id="cxForm"><input id="cxIn" type="text" placeholder="예: 중등 영어, 채점 도와주는 곳" autocomplete="off" enterkeyhint="send" maxlength="80"><button type="submit">보내기</button></form></div>`;
  document.body.appendChild(ov);
  log=ov.querySelector('#cxLog');inp=ov.querySelector('#cxIn');
  ov.querySelector('#cxX').onclick=close;
  ov.addEventListener('click',e=>{if(e.target===ov)close()});
  ov.querySelector('#cxForm').onsubmit=e=>{e.preventDefault();const v=inp.value.trim();if(v){inp.value='';ask(v)}};
  ov.querySelectorAll('.cx-chip').forEach(b=>b.onclick=()=>ask(b.textContent));
  log.addEventListener('click',e=>{
    const card=e.target.closest('.cx-card');
    if(card){const d=card.dataset.day;if(d&&d!==curDay())setDay(d,true);try{X().openBooth(card.dataset.code)}catch(err){}return}
    const a=e.target.closest('.cx-btn');
    if(a){if(a.dataset.go){close();try{const g=a.dataset.go;if(g==='docent'&&window.ExpoConsult)window.ExpoConsult.openForm('docent');else if(g==='quiz')X().openQuiz();else X().go(g)}catch(err){}}else if(a.dataset.day){setDay(a.dataset.day)}else if(a.dataset.ask){ask(a.dataset.ask)}}
  });
  botSay({say:'안녕하세요, 선생님. <b>학교급·교과·고민</b>을 편하게 적어 주세요. 오늘 부스 중에서 골라 드릴게요. 업체명이나 부스 번호(A-8)로 물어보셔도 돼요.'});
}
function renderDays(){
  if(!ov)return;const d=curDay();let url='';try{url=S.config().chatUrl||''}catch(e){}
  ov.querySelector('#cxDays').innerHTML=dates.map(x=>`<button class="cx-day ${x.iso===d?'on':''}" data-day="${x.iso}">${x.label} ${x.dowKo}</button>`).join('')+(/^https?:\/\//.test(url)?`<a class="cx-ext" href="${esc(url)}" target="_blank" rel="noopener">추천 챗봇 열기 ↗</a>`:'');
  ov.querySelectorAll('.cx-day').forEach(b=>b.onclick=()=>setDay(b.dataset.day));
}
function setDay(iso,silent){
  if(iso===curDay())return;
  try{if(X().setDay)X().setDay(iso);else{const b=document.querySelector(`#days [data-day="${iso}"]`);b&&b.click()}}catch(e){}
  renderDays();
  if(silent)return;
  if(lastQ)ask(lastQ,`${dLabel(iso)} 기준으로 다시 볼게요.`);else botSay({say:`<b>${dLabel(iso)}</b> 부스 기준으로 답할게요.`});
}
function scroll(){requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight})}
function botSay(r){
  const el=document.createElement('div');el.className='cx-m b';
  let h=`<div class="say">${r.say}</div>`;
  if(r.cards&&r.cards.length)h+=`<div class="cx-cards">${r.cards.map(cardHtml).join('')}</div>`;
  if(r.cons&&r.cons.length)h+=`<div class="cx-lbl">상담 코너에서도 만나요</div><div class="cx-cards">${r.cons.map(cardHtml).join('')}</div>`;
  if(r.note)h+=`<div class="cx-note">${r.note}</div>`;
  const acts=(r.acts||[]).map(([t,g])=>`<button class="cx-btn" data-go="${esc(g)}">${esc(t)}</button>`);
  if(r.switchTo)acts.push(`<button class="cx-btn" data-day="${esc(r.switchTo)}">${esc(dLabel(r.switchTo))} 부스로 보기</button>`);
  if(acts.length)h+=`<div class="cx-act">${acts.join('')}</div>`;
  el.innerHTML=h;log.appendChild(el);
  if(el.previousElementSibling&&el.previousElementSibling.classList.contains('u'))requestAnimationFrame(()=>{log.scrollTop=Math.max(0,el.previousElementSibling.offsetTop-log.offsetTop-6)});else scroll();
}
function ask(q,pre){
  if(busy)return;busy=true;lastQ=q;
  const u=document.createElement('div');u.className='cx-m u';u.textContent=pre?pre:q;log.appendChild(u);
  const d=document.createElement('div');d.className='cx-m b';d.innerHTML='<span class="cx-dots"><i></i><i></i><i></i></span>';log.appendChild(d);scroll();
  setTimeout(()=>{d.remove();let r;try{r=answer(q)}catch(e){r={say:`지금은 답을 만들지 못했어요. ${STAFF}`}}
    /* 못 찾은 질문: 다음 길을 버튼으로 주고, 운영진이 볼 수 있게 남김(이름·연락처 없이 질문만) */
    if(!(r.cards&&r.cards.length)&&!(r.cons&&r.cons.length)&&!r.switchTo&&!(r.acts&&r.acts.length)){
      r.acts=[['운영진에게 맡기기','docent'],['질문 5개로 추천받기','quiz']];
      try{S.addLog({type:'chatmiss',uid:(X().me||{}).uid,day:curDay(),q:String(q).slice(0,80)})}catch(e){}}
    botSay(r);busy=false},380);
}
function closeNow(){if(!ov)return;ov.classList.remove('on');document.documentElement.style.overflow=''}
function open(){build();renderDays();ov.classList.add('on');document.documentElement.style.overflow='hidden';scroll();X().nav&&X().nav.push('chat',closeNow)}
function close(){if(!ov||!ov.classList.contains('on'))return;if(!(X().nav&&X().nav.pop('chat')))closeNow()}

/* ---------- 홈 입구 ---------- */
function mountEntry(){
  const slot=document.querySelector('#chatEntry');if(!slot||slot.querySelector('.cx-entry'))return;
  const b=document.createElement('button');b.type='button';b.className='cx-entry';
  b.innerHTML=`<span class="ic"><i></i></span><span class="tx"><div class="t">키워드로 부스 찾기</div><div class="s">학교급·교과·필요한 것만 고르면 돼요</div></span><span class="go">고르기</span>`;
  b.onclick=()=>window.ExpoPick?window.ExpoPick.open():open();slot.appendChild(b);
}
function install(){mountEntry();window.addEventListener('expo-render',()=>{setTimeout(mountEntry,0);if(ov&&ov.classList.contains('on'))renderDays()})}
window.ExpoChat={open,close,answer,parse};
if(window.__expo)install();else window.addEventListener('expo-ready',install,{once:true});
if(document.readyState!=='complete')window.addEventListener('load',mountEntry);
})();
