/* 키워드로 부스 찾기: 업체 소개 자료에서 잡히는 키워드만 보여 주고, 고르면 그날 부스가 바로 나옴 (입력 없음) */
(function(){
const S=window.Store,B=window.EXPO_BASE,X=()=>window.__expo||{};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const introOf=c=>X().introOf?X().introOf(c):{intro:'',features:[],target:'',subjects:''};
const textOf=c=>{const i=introOf(c);return [c.service,c.category,c.tag,i.intro,(i.features||[]).join(' '),i.subjects].join(' ')};
const LEVELS=[['초등','초'],['중등','중'],['고등','고']];
/* 교과: 업체 소개의 교과·분류에 적힌 것 기준 */
const SUBJ=[['국어',/국어/],['영어',/영어|원서/],['수학',/수학/],['과학',/과학|실험/],['사회',/사회(?!정서)/],['정보',/정보|코딩|SW|소프트웨어/],['음악·미술',/음악|미술|작곡|디자인/],['전과목',/전 ?과목|전 ?교과|범교과/]];
/* 필요한 것: 소개 문구·주요 기능에 실제로 나오는 말 기준 */
const NEED=[
 ['AI 채점·피드백',/채점|피드백|루브릭|서술형|논술|첨삭/],
 ['생기부·세특',/생활기록부|생기부|세특|학생부/],
 ['업무 줄이기',/업무|공문|행정|HWP|한글 문서/],
 ['맞춤 학습·진단',/진단|맞춤|수준별|개별화/],
 ['수업 자료·영상 제작',/영상|디자인|프레젠테이션|이미지|콘텐츠 ?제작|콘텐츠제작/],
 ['코딩·로봇',/코딩|로봇|드론|피지컬|자율주행/,null,/충전|보관함/],
 ['독서·글쓰기',/독서|글쓰기|원서|문해|읽은 책/],
 ['영어 말하기',/발음|회화|말하기|스피킹|영어 대화/,/영어|원서/],
 ['퀴즈·협업 활동',/퀴즈|협업|모둠|게임형/],
 ['마음·학급 운영',/사회정서|교우|감정|학급 ?운영|SEL/],
 ['학습 관리·리포트',/LMS|리포트|모니터링|대시보드|학습 ?관리/],
 ['기기·교실 장비',/전자칠판|충전|보관함|기기 관리|음향|마이크|하드웨어/],
 ['클라우드·계정',/클라우드|Workspace|Apple|Google|Microsoft/],
 ['가상 실험·탐구',/가상 ?실험|탐구|시뮬레이션/],
 ['진로',/진로/]
];
const css=`
.pk-ov{position:fixed;inset:0;z-index:45;display:none;background:var(--paper,#FFF8EE);color:var(--ink,#2B3566);flex-direction:column;word-break:keep-all}
.pk-ov.on{display:flex}
.pk-hd{padding:14px 16px 10px;border-bottom:1.5px solid #ebe5d8;background:#fff}
.pk-hd .r{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.pk-hd h2{margin:0;font-size:21px;font-weight:800;letter-spacing:-.5px}
.pk-hd small{display:block;font-size:12.5px;color:#6b7190;font-weight:600;margin-top:2px}
.pk-x{width:38px;height:38px;border-radius:50%;border:1.5px solid #dcd6c8;background:#fff;font-size:20px;color:inherit;flex:none}
.pk-days{display:flex;gap:6px;margin-top:10px}
.pk-days button{padding:6px 14px;border-radius:999px;border:1.5px solid #cfd5e6;background:#fff;font-weight:800;font-size:13px;color:inherit}
.pk-days button.on{background:var(--ink,#2B3566);border-color:var(--ink,#2B3566);color:#fff}
.pk-body{flex:1;overflow:auto;padding:12px 16px 20px}
.pk-g{font-size:12px;font-weight:800;color:#6b7190;margin:12px 0 6px}
.pk-g:first-child{margin-top:0}
.pk-chips{display:flex;flex-wrap:wrap;gap:6px}
.pk-chips button{padding:8px 12px;border-radius:999px;border:1.5px solid #cfd5e6;background:#fff;font-size:13.5px;font-weight:700;color:inherit;line-height:1.1}
.pk-chips button i{font-style:normal;font-size:11px;color:#9aa0b8;margin-left:4px;font-weight:700}
.pk-chips button.on{background:var(--coral,#E57B73);border-color:var(--coral,#E57B73);color:#fff}
.pk-chips button.on i{color:#ffe4e0}
.pk-res{margin-top:16px;border-top:1.5px dashed #dcd6c8;padding-top:12px}
.pk-res h3{margin:0 0 8px;font-size:15px;font-weight:800}
.pk-res h3 span{color:var(--coral2,#d9635a)}
.pk-card{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;background:#fff;border:1.5px solid #e3dfd3;border-radius:14px;padding:10px 11px;margin-bottom:7px;color:inherit;font-family:inherit}
.pk-card.cons{border-color:var(--coral,#E57B73)}
.pk-card .cd{flex:none;font:700 12px var(--mono,monospace);background:#eef4f4;color:#2b7d7c;border-radius:8px;padding:5px 7px;min-width:44px;text-align:center}
.pk-card.cons .cd{background:#fdebe8;color:#c85a51}
.pk-card .sv{font-weight:800;font-size:15.5px;letter-spacing:-.4px;line-height:1.25}
.pk-card .co{font-size:12px;color:#6b7190;margin-top:1px}
.pk-card .in{font-size:12.5px;color:#4b5380;margin-top:4px;line-height:1.4}
.pk-card .tg{display:inline-block;font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;margin:5px 4px 0 0;background:#fdebe8;color:#c85a51}
.pk-empty{font-size:13.5px;color:#6b7190;padding:8px 0}
.pk-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.pk-btn{padding:11px 8px;border-radius:13px;font-weight:800;font-size:13.5px;border:1.5px solid #cfd5e6;background:#fff;color:inherit}
.pk-btn.c{background:var(--ink,#2B3566);border-color:var(--ink,#2B3566);color:#fff}
.pk-foot{margin-top:14px;font-size:12.5px;color:#6b7190;text-align:center}
.pk-foot button{font-weight:800;text-decoration:underline;color:inherit;background:none;border:0;padding:4px;font-size:12.5px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
let ov=null,sel={lv:null,subj:new Set(),need:new Set()};
const day=()=>X().day||B.dates[0].iso, dLbl=iso=>{const d=B.dates.find(x=>x.iso===iso);return d?`${d.label}(${d.dowKo})`:iso};
const boothsOf=iso=>S.booths(iso).filter(b=>b.c);
const lvOk=(c,lv)=>{if(!lv)return true;const t=introOf(c).target||'';return !t||t.includes(lv)||/교원|성인/.test(t)};
const hitS=(c,re)=>re.test((introOf(c).subjects||'')+' '+c.category+' '+c.tag+' '+c.service);
const hitN=(c,re,must,not)=>re.test(textOf(c))&&(!must||must.test((introOf(c).subjects||'')+' '+c.category+' '+c.tag+' '+c.service))&&(!not||!not.test(c.service));
function match(iso){
  const lv=sel.lv&&LEVELS.find(l=>l[0]===sel.lv)[1];
  return boothsOf(iso).filter(b=>lvOk(b.c,lv)).map(b=>{const why=[];
    SUBJ.forEach(([k,re])=>{if(sel.subj.has(k)&&hitS(b.c,re))why.push(k)});
    let ns=0,nn=0;why.length&&(ns=why.length);
    NEED.forEach(([k,re,must,not])=>{if(sel.need.has(k)&&hitN(b.c,re,must,not)){why.push(k);nn++}});
    const prim=SUBJ.some(([k,re])=>sel.subj.has(k)&&re.test(b.c.tag))?1:0;
    return {b,why,ns,nn,prim}})
    /* 교과와 필요한 것을 둘 다 골랐으면 양쪽 모두 맞는 부스만(고를수록 좁혀지게) */
    .filter(x=>(!sel.subj.size||x.ns)&&(!sel.need.size||x.nn))
    .sort((x,y)=>y.prim-x.prim||y.why.length-x.why.length||(x.b.type>y.b.type?1:-1)||(+x.b.code.slice(2))-(+y.b.code.slice(2)));
}
function render(){
  const iso=day(),bs=boothsOf(iso),lv=sel.lv&&LEVELS.find(l=>l[0]===sel.lv)[1],pool=bs.filter(b=>lvOk(b.c,lv));
  const cnt=(re,fn)=>pool.filter(b=>fn(b.c,re)).length;
  const chip=(grp,k,n)=>`<button data-g="${grp}" data-k="${esc(k)}" class="${(grp==='lv'?sel.lv===k:sel[grp].has(k))?'on':''}">${esc(k)}${n!=null?`<i>${n}</i>`:''}</button>`;
  const subj=SUBJ.map(([k,re])=>[k,cnt(re,hitS)]).filter(x=>x[1]||sel.subj.has(x[0]));
  const need=NEED.map(([k,re,must,not])=>[k,pool.filter(b=>hitN(b.c,re,must,not)).length]).filter(x=>x[1]||sel.need.has(x[0]));
  const any=sel.lv||sel.subj.size||sel.need.size, res=any?match(iso):[];
  const other=B.dates.filter(d=>d.iso!==iso).map(d=>({d,n:any?match(d.iso).length:0})).filter(x=>x.n)[0];
  const first=s=>{const m=String(s||'').match(/^.*?[.!?。](\s|$)/);return (m?m[0]:String(s||'')).trim()};
  $('#pkBody').innerHTML=`
   <div class="pk-g">학교급</div><div class="pk-chips">${LEVELS.map(l=>chip('lv',l[0])).join('')}</div>
   <div class="pk-g">교과</div><div class="pk-chips">${subj.map(x=>chip('subj',x[0],x[1])).join('')}</div>
   <div class="pk-g">필요한 것 · 여러 개 골라도 돼요</div><div class="pk-chips">${need.map(x=>chip('need',x[0],x[1])).join('')}</div>
   <div class="pk-res">${!any?`<div class="pk-empty">위에서 고르면 ${dLbl(iso)} 부스가 바로 나와요. 숫자는 해당 부스 수예요.</div>`
     :`<h3>${dLbl(iso)} · <span>${res.length}곳</span></h3>${res.length?res.slice(0,12).map(({b,why})=>{const i=introOf(b.c),cons=b.type==='consult';
        return `<button class="pk-card ${cons?'cons':''}" data-code="${b.code}"><span class="cd">${b.code}</span><span><div class="sv">${esc(b.c.service)}</div><div class="co">${esc(b.c.company)}${cons?' · 상담 코너':''}</div>${i.intro?`<div class="in">${esc(first(i.intro))}</div>`:''}${why.map(w=>`<span class="tg">${esc(w)}</span>`).join('')}</span></button>`}).join('')
       +(res.length>12?`<div class="pk-empty">가까운 순으로 12곳만 보여 드려요. 키워드를 더 고르면 좁혀져요.</div>`:'')
       +`<div class="pk-act"><button class="pk-btn c" id="pkMap">지도에 표시하기</button><button class="pk-btn" id="pkClr">다시 고르기</button></div>`
       :`<div class="pk-empty">${dLbl(iso)}에는 딱 맞는 부스가 없어요.</div><div class="pk-act"><button class="pk-btn" id="pkClr">다시 고르기</button><button class="pk-btn c" id="pkDoc">운영진에게 맡기기</button></div>`}
       ${other?`<div class="pk-empty" style="margin-top:8px">${dLbl(other.d.iso)}에는 ${other.n}곳이 있어요. <button class="pk-btn" data-day="${other.d.iso}" style="padding:5px 10px;font-size:12px">${other.d.label} 보기</button></div>`:''}`}</div>
   <div class="pk-foot">찾는 말이 없나요? <button id="pkChat">직접 적어서 찾기</button> · <button id="pkDoc2">운영진에게 맡기기</button></div>`;
  $('#pkDays').innerHTML=B.dates.map(d=>`<button data-day="${d.iso}" class="${d.iso===iso?'on':''}">${d.label} ${d.dowKo}</button>`).join('');
  $$('#pkBody .pk-chips button').forEach(b=>b.onclick=()=>{const g=b.dataset.g,k=b.dataset.k;if(g==='lv')sel.lv=sel.lv===k?null:k;else sel[g].has(k)?sel[g].delete(k):sel[g].add(k);const y=$('#pkBody').scrollTop;render();$('#pkBody').scrollTop=y});
  $$('.pk-ov [data-day]').forEach(b=>b.onclick=()=>{X().setDay&&X().setDay(b.dataset.day);render()});
  $$('#pkBody .pk-card').forEach(b=>b.onclick=()=>X().openBooth&&X().openBooth(b.dataset.code));
  const on=(id,fn)=>{const e=$(id);if(e)e.onclick=fn};
  on('#pkClr',()=>{sel={lv:null,subj:new Set(),need:new Set()};render();$('#pkBody').scrollTop=0});
  on('#pkMap',()=>{const me=X().me;if(!me)return;if(me.course&&me.course.flavor!=='pick')me.coursePrev=me.course;me.course={day:iso,codes:res.slice(0,8).map(x=>x.b.code),flavor:'pick',t:Date.now()};X().save&&X().save();close();X().renderAll&&X().renderAll();X().go&&X().go('map');X().toast&&X().toast(me.coursePrev?"지도에 표시했어요 · 이전 코스는 '내 코스'에서 되돌려요":'고른 부스를 지도에 표시했어요')});
  const doc=()=>{close();window.ExpoConsult&&window.ExpoConsult.openForm('docent')};on('#pkDoc',doc);on('#pkDoc2',doc);
  on('#pkChat',()=>{close();window.ExpoChat&&window.ExpoChat.open()});
}
function build(){if(ov)return;ov=document.createElement('div');ov.className='pk-ov';
  ov.innerHTML=`<div class="pk-hd"><div class="r"><div><h2>키워드로 부스 찾기</h2><small>업체 소개 자료에 있는 내용만 보여 드려요</small></div><button class="pk-x" id="pkX" aria-label="닫기">×</button></div><div class="pk-days" id="pkDays"></div></div><div class="pk-body" id="pkBody"></div>`;
  document.body.appendChild(ov);$('#pkX').onclick=close}
function closeNow(){if(ov)ov.classList.remove('on');document.documentElement.style.overflow=''}
function open(){build();render();ov.classList.add('on');document.documentElement.style.overflow='hidden';X().nav&&X().nav.push('pick',closeNow)}
function close(){if(!ov||!ov.classList.contains('on'))return;if(!(X().nav&&X().nav.pop('pick')))closeNow()}
window.ExpoPick={open,close};
})();
