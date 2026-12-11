/* 에듀테크 스탬프 팝업 · 참가 교사용 화면 (시안, localStorage) */
(function(){
const B=window.EXPO_BASE, S=window.Store;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LEVELS=['초등','중등','고등','특수','유치원','기타'];
const ZC={demo:'#3FA9A8',consult:'#E57B73'};
const PAL=['#E8798A','#3FA9A8','#46558F','#E57B73'];
/* 분류 순서와 색: 전과목 → 교과 → 독서·마음 → 정보·코딩 → 평가 → 콘텐츠·협업 → 업무·클라우드 → 기기 */
const TAG_GROUPS=[['전과목',['전과목'],'#E8A93A'],['교과',['수학','영어','과학','음악'],'#5B8DD6'],['독서·마음',['독서','사회정서'],'#6FAE45'],['정보·코딩',['정보·코딩'],'#9B7BD4'],['평가',['평가'],'#E0685F'],['콘텐츠·협업',['콘텐츠 제작','콘텐츠제작','협업·퀴즈'],'#E8798A'],['업무·클라우드',['업무','클라우드'],'#3FA9A8'],['기기',['하드웨어'],'#8A8FA8'],['기타',['추가 신청','추가신청'],'#B9BED3']];
const TAG_ORDER=TAG_GROUPS.flatMap(g=>g[1]);
const tagGroup=t=>TAG_GROUPS.find(g=>g[1].includes(t))||TAG_GROUPS[TAG_GROUPS.length-1];
const tagColor=t=>tagGroup(t)[2];
const tagRank=t=>{const i=TAG_ORDER.indexOf(t);return i<0?99:i};

/* ---------- 업체 소개 ---------- */
let INTRO={};
function loadIntro(obj){(obj&&obj.companies||[]).forEach(x=>INTRO[x.id]=x)}
loadIntro(window.EXPO_INTRO);
if(location.protocol.startsWith('http'))fetch('companies_intro.json').then(r=>r.ok?r.json():null).then(j=>{if(j){INTRO={};loadIntro(j);renderAll()}}).catch(()=>{});
function introOf(c){
  const i=INTRO[c.id];
  if(i&&i.status==='ok')return i;
  /* 원문을 아직 못 읽은 업체: 빈칸 없이 서비스명·분류로 짧게 */
  return {intro:`현장에서 직접 만나 보세요.`,features:[],target:'',subjects:c.tag,status:'준비 중'};
}

/* ---------- 상태 ---------- */
const kst=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
const today=kst();
let day=(B.dates.find(d=>d.iso===today)||B.dates[0]).iso;
const TESTMODE=(()=>{let t=/[?&]test=1/.test(location.search)||/^(localhost|127\.)/.test(location.hostname);try{if(t)sessionStorage.setItem('expo26_test','1');else t=sessionStorage.getItem('expo26_test')==='1'}catch(e){}return t})();
if(!TESTMODE){const tb=document.querySelector('.test-badge');if(tb)tb.remove()}
let view='home', mode='grid', filter='all', zoom=null;
let me=S.me();
if(!me)me={uid:'u'+Math.random().toString(36).slice(2,9),name:'',level:'',stamps:{},reviews:{},consult:{},spins:[],survey:false,surveyDone:false,raffleNo:null,course:null,sound:false,created:Date.now()};
me.course=me.course||null;
const save=()=>S.saveMe(me);
const key=(d,c)=>d+'|'+c;
const cfg=()=>S.config();
const dObj=()=>B.dates.find(d=>d.iso===day);
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1900)}

/* ---------- 반짝 + 효과음(선택) ---------- */
let AC=null;
const SND={get on(){try{return localStorage.getItem('expo26_sound')!=='0'}catch(e){return true}},set(v){try{localStorage.setItem('expo26_sound',v?'1':'0')}catch(e){}}};
const toneSeq=seq=>{let t=0;return seq.map(([f,d])=>{const x=[f,t,d+.09];t+=d;return x})};
function beep(seq){if(!SND.on||!window.ExpoTone)return;window.ExpoTone(toneSeq(seq))}
const SFX={stamp:[[880,.07],[1318.5,.14]],coin:[[1568,.07],[2093,.16]],note:[[988,.08],[1174.7,.13]],push:[[660,.06],[880,.09]],rattle:[[300,.07],[340,.07],[300,.07]],drop:[[130,.12],[95,.18]],win:[[523.25,.09],[659.25,.09],[783.99,.09],[1046.5,.12],[1318.5,.34]],lose:[[440,.13],[392,.22]],again:[[659.25,.08],[880,.08],[659.25,.08],[880,.16]],ok:[[783.99,.08],[1046.5,.16]]};
const sfx=n=>beep(SFX[n]||[]);
/* 효과음을 미리 만들어 둬서 누르는 순간 바로 나게 */
{const warm=()=>{try{window.ExpoTone&&window.ExpoTone.warm&&window.ExpoTone.warm(Object.values(SFX).map(toneSeq))}catch(e){}};setTimeout(warm,600);addEventListener('pointerdown',()=>setTimeout(warm,0),{once:true,passive:true})}
const buzz=p=>{try{if(SND.on&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
function sparkle(x,y,n=18){x=x??innerWidth/2;y=y??innerHeight/2;
  for(let i=0;i<n;i++){const s=document.createElement('i');s.className='spark';const a=Math.random()*Math.PI*2,r=60+Math.random()*90;
    s.style.cssText=`left:${x}px;top:${y}px;background:${PAL[i%4]};--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r}px;border-radius:${i%3?'50%':'2px'}`;
    document.body.appendChild(s);setTimeout(()=>s.remove(),950)}}
$('#sndBtn').onclick=()=>{SND.set(!SND.on);renderSnd();if(SND.on)beep([[660,.12],[880,.15]]);toast(SND.on?'효과음을 켰어요':'효과음을 껐어요')};
function renderSnd(){$('#sndBtn').classList.toggle('off',!SND.on)}

/* ---------- 계산 ---------- */
const allStamps=()=>Object.keys(me.stamps).length;
const dayStamps=()=>Object.keys(me.stamps).filter(k=>k.startsWith(day)).length;
const bonus=()=>cfg().reviewOn&&cfg().reviewBonus?Object.keys(me.reviews).length:0;
const isCons=k=>k.includes('|B-');
const candies=()=>Object.keys(me.stamps).reduce((n,k)=>n+(isCons(k)?(+cfg().consultWeight||1):1),0)+bonus();
/* 같은 업체가 다른 날 시연/상담에 배정됐는지 (운영실 배정 데이터로 자동) */
function crossNote(b){
  if(!b||!b.c)return '';
  const other=B.dates.find(d=>d.iso!==day), cur_=B.dates.findIndex(d=>d.iso===day), oi=B.dates.findIndex(d=>d.iso===other.iso);
  const ob=S.booths(other.iso).find(x=>x.cid===b.cid); if(!ob)return '';
  const when=oi<cur_?'어제':'내일';
  if(b.type==='consult'&&ob.type==='demo')return oi<cur_?`어제 시연 놓쳤다면 오늘 ${b.code}에서 만나요`:`내일은 ${ob.code} 시연 부스에서도 만나요`;
  if(b.type==='demo'&&ob.type==='consult')return `${when}(${other.label}) ${ob.code} 상담 코너에서도 만나요`;
  return '';
}
const again=()=>me.spins.filter(s=>s.prize==='한 번 더!').length;
const drawDay=()=>B.dates.some(d=>d.iso===today)?today:day;
const spinsToday=()=>me.spins.filter(s=>s.day===drawDay()&&!s.special).length;
const spinCap=()=>{const m=+cfg().maxSpins||0;return m>0&&spinsToday()>=m};
const hasSpecial=()=>!!(me.special&&!me.special.used);
const coins=()=>Math.max(0,Math.floor(candies()/cfg().stampsPerSpin)+again()+(+me.testCoins||0)+(me.special?1:0)-me.spins.length);
function grantSpecial(){if(me.special||!cfg().specialOn)return;me.special={t:Date.now(),used:false};save();setTimeout(()=>{try{renderGacha();renderHome()}catch(e){}},0);setTimeout(()=>{toast('스페셜 뽑기권 1장이 생겼어요!');sfx('coin')},300)}
const evName=()=>cfg().eventStyle==='roulette'?'룰렛':'경품 뽑기';
const CANS=[['수업 반짝','민트','#3FA9A8'],['채점 해방','레몬','#F0C24B',1],['칼퇴 요정','콜라','#46558F'],['뚝딱 제작','딸기','#E8798A'],['삐빅 로봇','소다','#6FB6E0'],['마음 포근','복숭아','#F2A488'],['술술 독서','청포도','#8CC063'],['수학 든든','밀크','#F3E7CF',1],['함께 톡톡','사과','#D9605A']];

/* ---------- 날짜 ---------- */
function renderDays(){
  $('#days').innerHTML=B.dates.map(d=>`<button class="day ${d.iso===day?'on':''}" data-day="${d.iso}"><div class="d">${d.label} ${d.dowKo}</div><div class="w">${d.dow}${d.iso===today?'':''}</div>${d.iso===today?'<span class="tg">TODAY</span>':''}</button>`).join('');
  $$('#days .day').forEach(b=>b.onclick=()=>{day=b.dataset.day;renderAll()});
}

/* ---------- 홈 ---------- */
function renderHome(){
  const c=cfg(),n=c.stampsPerSpin,tot=candies(),into=tot%n,d=dObj();
  $('#dayLbl').textContent=`${d.label} ${d.dowKo} · 오늘 모은 스탬프`;
  $('#dayCnt').innerHTML=`${dayStamps()}<small> 개</small>`;
  const mine=Object.entries(me.stamps).sort((a,b)=>a[1].t-b[1].t);
  const glass=mine.map(([k,v],ix)=>{const co=S.company(v.cid);return isCons(k)?Array.from({length:+cfg().consultWeight||1},()=>`<i class="star" style="--c:${ZC.consult}"></i>`).join(''):`<i style="--c:${PAL[ix%4]}"></i>`}).join('')+
    Array.from({length:bonus()},()=>`<i style="--c:#E8798A"></i>`).join('');
  $('#jarGlass').innerHTML=glass;
  $('#coinRow').innerHTML=Array.from({length:n},(_,i)=>i<into?`<span class="coin f">♥</span>`:`<span class="coin">${i+1}</span>`).join('');
  const left=n-into, ck=coins();
  $('#coinHint').textContent=ck?`뽑기권 ${ck}장! ${cfg().eventStyle==='roulette'?'돌리러':'뽑으러'} 가요`:(left===1?'한 칸만 더! 곧 뽑기권이 생겨요':`${left}개 더 모으면 뽑기권 1장!`);
  $('#jarHint').textContent=tot?`전체 ${tot}개`:'';
  $('#pills').innerHTML=[`<span class="pill c">뽑기권 ${ck}장</span>`,
    c.reviewOn?`<span class="pill">체험 후기 ${Object.keys(me.reviews).length}건</span>`:'',
    me.raffleNo?`<span class="pill t">추첨 응모 완료</span>`:''].join('');
  {const b=$('#surveyStrip b');if(b)b.textContent=cfg().specialOn?'설문 1분 → 바로 뽑기':'설문 1분 → 추첨'}$('#surveyStripSub').textContent=me.raffleNo?'응모 완료!':(me.surveyDone?'추첨 응모가 남았어요':(cfg().specialOn?'뽑기권 1장 + 추첨 응모':'나가기 전에 꼭!'));
  $('#surveyStripOk').textContent=me.raffleNo?'DONE':'GO';
  $('#quizCtaSub').textContent=me.course&&me.course.flavor!=='pick'?`내 맛: ${me.course.flavor}`:'질문 5개 추천 코스';
  {const tc=$('#tlCandy');if(tc)tc.textContent=ck?`뽑기권 ${ck}장! 뽑으러 가요`:`스탬프 ${tot}개 · ${left}개 더 모으면 1번`;const tv=$('#tlVend');if(tv)tv.classList.toggle('ready',ck>0&&!spinCap());
   const ob=S.booths(day).filter(b=>b.c),vd=ob.filter(b=>me.stamps[key(day,b.code)]).length,tm=$('#tlMapS');if(tm)tm.textContent=vd?`${vd}곳 방문 · ${ob.length-vd}곳 남았어요`:'28곳 + 상담 6곳 한눈에';
   const tg=$('#openTag');if(tg){const d0=B.dates[0].iso,d1=B.dates[B.dates.length-1].iso;tg.textContent=today<d0?('D-'+Math.round((Date.parse(d0)-Date.parse(today))/864e5)):(today>d1?'THANK YOU':'OPEN')}const cn=$('#courseNone');if(cn)cn.classList.toggle('hide',!!(me.course&&me.course.day===day))}
  // 코스
  const cr=me.course&&me.course.day===day?me.course:null;
  $('#courseWrap').classList.toggle('hide',!cr);
  if(cr){$('#courseBox').innerHTML=`<div class="card"><div class="card-b"><div class="lbl">${cr.flavor==='pick'?'키워드로 고른 부스':esc(cr.flavor)+' 코스 · 입구에서 가까운 순서'}</div><div class="course" style="margin-top:8px">${cr.codes.map((code,i)=>{const b=S.booths(day).find(x=>x.code===code);if(!b||!b.c)return'';const done=me.stamps[key(day,code)];
    return `<button class="cstep" data-open="${code}"><span class="no ${done?'done':''}">${done?'✓':i+1}</span><span class="tx"><b>${code} ${esc(b.c.service)}</b><div>${esc(b.c.company)}</div></span></button>`}).join('')}</div>
    <button class="btn t" style="margin-top:10px" id="courseMap">지도에서 코스 보기</button>${me.coursePrev&&me.coursePrev.day===day?'<button class="btn o" style="margin-top:8px" id="courseBack">이전 코스로 되돌리기</button>':''}</div></div>`;
    {const cb=$('#courseBack');if(cb)cb.onclick=()=>{const p=me.coursePrev;me.coursePrev=me.course;me.course=p;save();renderAll();toast('이전 코스로 바꿨어요')}}
    $$('#courseBox [data-open]').forEach(x=>x.onclick=()=>openBooth(x.dataset.open));
    $('#courseMap').onclick=()=>{filter='course';go('map')};}
  // 상담 코너
  const cons=S.booths(day).filter(b=>b.type==='consult');
  $('#homeCons').innerHTML=cons.map(b=>b.c?`<button class="cbx" data-open="${b.code}"><div class="c">${b.code} · 상담 스탬프</div><div class="n">${esc(b.c.service)}</div><div class="v">${esc(b.c.company)}</div>${crossNote(b)?`<div class="v" style="color:var(--coral2);font-weight:800;white-space:normal">${esc(crossNote(b))}</div>`:''}</button>`
    :`<button class="cbx soon" data-soon="1"><div class="c">${b.code}</div><div class="n">곧 공개</div><div class="v">상담 업체 준비 중</div></button>`).join('');
  $$('#homeCons [data-open]').forEach(x=>x.onclick=()=>openBooth(x.dataset.open));
  $$('#homeCons [data-soon]').forEach(x=>x.onclick=()=>toast('상담 코너 업체는 곧 공개돼요'));
  // 스티커 선반
  const today_=Object.entries(me.stamps).filter(([k])=>k.startsWith(day)).sort((a,b)=>b[1].t-a[1].t);
  $('#shelf').innerHTML=today_.length?today_.map(([k,v],i)=>{const co=S.company(v.cid)||{};const code=k.split('|')[1];
    return `<button class="stk" style="--r:${[-3,2,-1,3][i%4]}deg" data-open="${code}"><span class="candy ${code[0]==='B'?'shine':''}" style="--c:${code[0]==='B'?ZC.consult:tagColor(co.tag)}"><b><i>${code}</i></b></span><div class="n">${esc(co.service)}</div><div class="v">${esc(co.company)}</div></button>`}).join('')
    :`<div class="empty">부스에 들러 첫 체험 스탬프를 받아 보세요</div>`;
  $$('#shelf [data-open]').forEach(x=>x.onclick=()=>openBooth(x.dataset.open));
}
$('#quizCta').onclick=()=>openQuiz();
/* 홈 진열창 버튼과 서랍 */
function fold(name,force){let opened=false;$$('#v-home .fold').forEach(f=>{const on=f.dataset.f===name&&(force||!f.classList.contains('open'));f.classList.toggle('open',on);if(on)opened=f});
  $$('.st-drawers button').forEach(b=>b.classList.toggle('on',!!opened&&b.dataset.fold===name));if(opened)setTimeout(()=>opened.scrollIntoView({behavior:'smooth',block:'nearest'}),60)}
$('#howBtn').onclick=()=>{$('#howOv').classList.add('on');navPush('how',()=>$('#howOv').classList.remove('on'))};
$('#howX').onclick=()=>{if(!navPop('how'))$('#howOv').classList.remove('on')};$('#howOv').onclick=e=>{if(e.target.id==='howOv')$('#howX').click()};
$('#tlMap').onclick=()=>go('map');$('#tlVend').onclick=()=>go('gacha');
$('#tlPick').onclick=()=>window.ExpoPick?window.ExpoPick.open():(window.ExpoChat&&window.ExpoChat.open());
$('#tlCons').onclick=()=>fold('consult',true);
$$('.st-drawers button').forEach(b=>b.onclick=()=>fold(b.dataset.fold));
$('#surveyStrip').onclick=()=>{go('gacha');setTimeout(()=>$('#special').scrollIntoView({behavior:'smooth'}),60)};

/* ---------- 지도 ---------- */
const F=B.floor;
function boothMatch(b){
  if(filter==='all')return true;
  if(filter==='consult')return b.type==='consult';
  if(filter==='course')return !!(me.course&&me.course.day===day&&me.course.codes.includes(b.code));
  return b.c&&b.c.tag===filter;
}
function renderFilters(){
  const tags=[...new Set(S.booths(day).filter(b=>b.c).map(b=>b.c.tag))];
  const order=tags.slice().sort((x,y)=>tagRank(x)-tagRank(y));
  if(!['all','consult','course'].includes(filter)&&!order.includes(filter))filter='all';
  const hasCourse=me.course&&me.course.day===day;
  if(filter==='course'&&!hasCourse)filter='all';
  $('#filters').innerHTML=`<button class="f ${filter==='all'?'on':''}" data-f="all">전체</button>`+(hasCourse?`<button class="f crs ${filter==='course'?'on':''}" data-f="course">내 코스</button>`:'')+
    `<button class="f cons ${filter==='consult'?'on':''}" data-f="consult">상담 코너</button>`+order.map(t=>`<button class="f ${filter===t?'on':''}" data-f="${t}"><i class="fd" style="background:${tagColor(t)}"></i>${t}</button>`).join('');
  $$('#filters .f').forEach(b=>b.onclick=()=>{filter=b.dataset.f;renderMap()});
}
function fitZoom(){const w=($('#mapScroll').clientWidth||360)-16;return w/F.w}
function renderPlan(){
  if(zoom==null)zoom=fitZoom();
  const z=zoom, P=$('#plan'), bs=S.booths(day);
  P.style.width=F.w*z+'px';P.style.height=F.h*z+'px';
  const R=r=>`left:${r.x*z}px;top:${r.y*z}px;width:${r.w*z}px;height:${r.h*z}px`;
  let h=`<div class="wall" style="${R(F.walls.hall)}"></div><div class="wall lobby" style="${R(F.walls.lobby)}"></div>`;
  h+=`<div class="wlabel" style="left:${(F.walls.hall.x+1)*z}px;top:${(F.walls.hall.y+0.15)*z}px">제3전시장</div>`;
  h+=`<div class="wlabel" style="left:${(F.walls.lobby.x+30)*z}px;top:${(F.walls.lobby.y+3)*z}px">로비</div>`;
  F.items.forEach(it=>{
    if(it.t==='open')h+=`<div class="openarea" style="${R(it)}"></div>`;
    if(it.t==='fac')h+=`<div class="fac ${it.kind}" style="${R(it)};font-size:${Math.max(10,Math.min(15,z*2.4))}px">${esc(it.label)}</div>`;
  });
  const rot=code=>[-1.5,1,-.5,1.5,0,.8][(parseInt(code.slice(2))||0)%6];
  F.items.filter(i=>i.t==='booth').forEach(it=>{
    const b=bs.find(x=>x.code===it.code)||{code:it.code,type:it.code[0]==='A'?'demo':'consult'};
    const st=me.stamps[key(day,it.code)], cons=b.type==='consult', inR=me.course&&me.course.day===day&&me.course.codes.includes(it.code);
    const cls=['booth',cons?'cons':'',b.c?'':'soon',st?'st':'',boothMatch(b)?'':'dim',inR?'rt':''].join(' ');
    const fs=Math.max(8,Math.min(13,z*.95));
    h+=`<button class="${cls}" data-open="${it.code}" style="${R(it)};--r:${rot(it.code)}deg"><span class="c" style="font-size:${fs}px">${it.code}</span>${z>9?`<span class="n" style="font-size:${fs*.92}px">${b.c?esc(shortSv(b.c)):'곧 공개'}</span>`:''}</button>`;
  });
  // 상담 코너 가는 길(코랄 점선, 항상)
  { const ent=F.items.find(i=>i.label==='3전시장 출입구'), Bs=F.items.filter(i=>i.t==='booth'&&i.code[0]==='B');
    if(ent&&Bs.length){const ex=(ent.x+ent.w/2)*z, ey=ent.y*z, bx=(Bs[0].x+Bs[Bs.length-1].x+Bs[Bs.length-1].w)/2*z, by=(Bs[0].y+Bs[0].h+1.2)*z, ax=(25-2)*F.cx*z;
      h+=`<svg class="route" width="${F.w*z}" height="${F.h*z}"><path d="M${ex},${ey} L${ex},${ey-1.2*z} L${ax},${ey-1.2*z} L${ax},${by} L${bx},${by} L${bx},${(Bs[0].y+Bs[0].h)*z+3}" fill="none" stroke="#E57B73" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round" opacity=".85"/></svg>
      <div class="wlabel" style="left:${ax+6}px;top:${(ey/z-8)*z}px;color:#c85a51;font-size:${Math.max(12,Math.min(17,z*1.5))}px">↑ 상담 코너 가는 길</div>`}}
  // 코스 동선(점선)
  if(me.course&&me.course.day===day){
    const pts=me.course.codes.map(code=>F.items.find(i=>i.code===code)).filter(Boolean).map(i=>[(i.x+i.w/2)*z,(i.y+i.h/2)*z]);
    const start=F.items.find(i=>i.label==='3전시장 출입구');
    if(start)pts.unshift([(start.x+start.w/2)*z,(start.y)*z]);
    h+=`<svg class="route" width="${F.w*z}" height="${F.h*z}"><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#E8798A" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    pts.slice(1).forEach((p,i)=>h+=`<span class="rnum" style="left:${p[0]}px;top:${p[1]}px">${i+1}</span>`);
  }
  P.innerHTML=h;
  $$('#plan [data-open]').forEach(x=>x.onclick=()=>{const b=bs.find(y=>y.code===x.dataset.open);if(b&&b.c)openBooth(b.code);else toast('이 상담 코너는 곧 문 열어요')});
}
/* ---------- 한눈 지도 (배치도 상대 위치 유지, 한 화면) ---------- */
const SHORT=[['비상교육','온리원·옥수수'],['밀크T','밀크T·지니아'],['충전보관함','코딩로봇 충전함'],['VAS','무선음향 VAS'],['e-RISE','전자칠판 캐비닛'],['엘리스','엘리스LXP'],['Ai영어쌤','Ai영어쌤'],['리딩스타','리딩스타'],['수학대왕','수학대왕'],['부기','부기 BOOKIE'],['우리반','우리반'],['Google Workspace','Google Workspace'],['알티노','알티노 자율주행차'],['Apple','Apple 교육'],['아트봉봉','스쿨런·아트봉봉'],['Adobe','Adobe'],['에스덕','에스덕과학']];
const shortSv=c=>{let s=String(c.short||c.service||'');const o=SHORT.find(x=>s.includes(x[0]));if(o)return o[1];s=s.replace(/\(.*?\)/g,' ').split(/[,:+]| - |-(?=[가-힣])/)[0].replace(/\s+/g,' ').trim();return s||c.company};
function renderGrid(){
  const G=$('#gridView');if(!G)return;
  const bs=S.booths(day), its=F.items.filter(i=>i.t==='booth'), As=its.filter(i=>i.code[0]==='A'), Bs=its.filter(i=>i.code[0]==='B').sort((a,b)=>a.x-b.x);
  const xs=[...new Set(As.map(i=>i.x))].sort((a,b)=>a-b), colOf=x=>[1,3,4,6][xs.indexOf(x)]||1;
  const minY=Math.min(...As.map(i=>i.y)), maxY=Math.max(...As.map(i=>i.y)), rowOf=y=>Math.round((y-minY)/1.5)+1, rows=rowOf(maxY)+1;
  const crs=me.course&&me.course.day===day?me.course.codes:[];
  const cell=(it,style)=>{const b=bs.find(x=>x.code===it.code)||{code:it.code,type:it.code[0]==='A'?'demo':'consult'},cons=b.type==='consult',st=me.stamps[key(day,it.code)],ri=crs.indexOf(it.code);
    return `<button class="gc ${cons?'cons':''} ${b.c?'':'soon'} ${st?'st':''} ${boothMatch(b)?'':'dim'} ${ri>=0?'rt':''}" data-open="${it.code}" style="${style};--tc:${b.c?tagColor(b.c.tag):'#cfd5e6'};--rot:${[-.7,.5,-.3,.8,0,-.5][(parseInt(it.code.slice(2))||0)%6]}deg">${b.c?'<i class="tp"></i>':''}<span class="k">${it.code}${st?' <em class="vs">방문</em>':''}</span><span class="s">${b.c?esc(shortSv(b.c)):(cons?'곧 공개':'준비 중')}</span>${ri>=0?`<span class="rn">${ri+1}</span>`:''}</button>`};
  const avail=Math.max(380,Math.min(560,innerHeight-360)), gh=Math.max(17,Math.min(24,Math.floor(avail/rows)));
  const door=F.items.find(i=>i.label==='3전시장 출입구'), info=F.items.find(i=>i.label==='안내 부스');
  const usedTags=B.tags.filter(t=>bs.some(b=>b.c&&b.c.tag===t));
  const open_=bs.filter(b=>b.c),doneN=open_.filter(b=>me.stamps[key(day,b.code)]).length,leftN=open_.length-doneN;
  const isl=As.filter(i=>colOf(i.x)===3).map(i=>rowOf(i.y)),r1=Math.min(...isl);
  G.innerHTML=`<div class="gmap"><div class="ghead"><b>제3전시장 지도</b><span>카드를 누르면 소개</span></div><div class="gearn">부스 QR을 찍으면 방문 도장(스탬프) 1개 · ${cfg().stampsPerSpin}개 모으면 경품 뽑기 1번</div>
   <div class="gB">${Bs.map(it=>cell(it,'')).join('')}</div>
   <div class="gA" style="--gh:${gh}px"><i class="road" style="grid-column:2;grid-row:1/span ${rows+1}"></i><i class="road" style="grid-column:5;grid-row:1/span ${rows+1}"></i>
   ${r1>3?`<span class="gnote c" style="grid-column:3/5;grid-row:1/${r1}">↑ 상담 코너<br>1:1로 편하게</span>`:''}
   ${(()=>{const zs={L:{},C:{},R:{}};As.forEach(it=>{const b=bs.find(x=>x.code===it.code);if(!b||!b.c)return;const c=colOf(it.x),z=c===1?'L':c===6?'R':'C',g=tagGroup(b.c.tag)[0];zs[z][g]=(zs[z][g]||0)+1});
      const top=z=>Object.entries(zs[z]).sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>x[0]).join(', ');const r2=Math.max(...isl)+2,mid=isl.slice().sort((x,y)=>x-y),gapS=mid[Math.floor(mid.length/2)-1]+2,gapE=mid[Math.floor(mid.length/2)];
      return (gapE-gapS>=3&&top('L')&&top('R')?`<span class="gnote z" style="grid-column:3/5;grid-row:${gapS}/${gapE}">← ${esc(top('L'))}<br>${esc(top('R'))} →</span>`:'')+(top('C')&&rows-r2>=2?`<span class="gnote z" style="grid-column:3/5;grid-row:${r2}/${rows}">가운데: ${esc(top('C'))}</span>`:'')})()}
   ${As.map(it=>cell(it,`grid-column:${colOf(it.x)};grid-row:${rowOf(it.y)}/span 2`)).join('')}
   ${info?`<div class="gfac" style="grid-column:6;grid-row:${rows}/span 2">안내 부스</div>`:''}
   ${door?`<div class="gfac door" style="grid-column:3/5;grid-row:${rows}/span 2">↑ 출입구 (로비)</div>`:''}</div>
   <div class="gprog"><b>${doneN}</b>/ ${open_.length}<div class="bar"><i style="width:${open_.length?Math.round(doneN/open_.length*100):0}%"></i></div><span>${leftN?leftN+'곳 남았어요':'다 돌았어요!'}</span><button id="gVend">${evName()}</button></div>
   </div>`;
  {const gv=$('#gVend');if(gv)gv.onclick=()=>go('gacha')}
  requestAnimationFrame(()=>{const a=G.querySelector('.gA');if(!a)return;const top=a.getBoundingClientRect().top;if(top<=0)return;const nav=document.querySelector('#nav');const nh=nav?innerHeight-nav.getBoundingClientRect().top:96;
    a.style.setProperty('--gh',Math.max(18,Math.min(26,Math.floor((innerHeight-top-nh-92)/(rows+1))))+'px')});
  $$('#gridView [data-open]').forEach(x=>x.onclick=()=>{const b=bs.find(y=>y.code===x.dataset.open);if(b&&b.c)openBooth(b.code);else toast('이 자리는 곧 공개돼요')});
}
function renderList(){
  const bs=S.booths(day).filter(b=>b.c&&boothMatch(b)).sort((a,b)=>(a.type===b.type?0:a.type==='consult'?1:-1)||(a.type==='demo'?tagRank(a.c.tag)-tagRank(b.c.tag):0)||(+a.code.slice(2))-(+b.code.slice(2)));
  let lastG=null;
  $('#listView').innerHTML=bs.map(b=>{const i=introOf(b.c),st=me.stamps[key(day,b.code)],cons=b.type==='consult';
    const g=cons?'상담 코너':tagGroup(b.c.tag)[0],gc=cons?'#E0685F':tagGroup(b.c.tag)[2],head=g!==lastG?`<div class="lgh"><i style="background:${gc}"></i>${g}</div>`:'';lastG=g;
    return head+`<button class="shop ${cons?'cons':''}" data-open="${b.code}"><div class="awning ${cons?'coral':''} sm"></div><div class="bd"><span class="code">${b.code}</span><div style="min-width:0">
    <div class="sv">${esc(b.c.service)}</div><div class="co">${esc(b.c.company)}</div><div class="one">${esc(i.intro)}</div>
    <div class="tags">${cons?'<span class="tag c">오늘도 여기 있어요 · 상담 스탬프</span>':''}${crossNote(b)?`<span class="tag c">${esc(crossNote(b))}</span>`:''}<span class="tag t">${esc(b.c.tag)}</span>${i.target?`<span class="tag">${esc(i.target)}</span>`:''}${st?'<span class="tag st">스탬프 받음</span>':''}</div></div></div></button>`}).join('')||`<div class="empty" style="margin:0">곧 부스이 채워져요</div>`;
  $$('#listView [data-open]').forEach(x=>x.onclick=()=>openBooth(x.dataset.open));
}
function renderMap(){renderFilters();renderGrid();renderPlan();renderList()}
$$('.seg button').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;$$('.seg button').forEach(x=>x.classList.toggle('on',x===b));
  $('#gridView').classList.toggle('hide',mode!=='grid');$('#mapView').classList.toggle('hide',mode!=='map');if(mode==='map'){zoom=null;renderPlan()}$('#listView').classList.toggle('hide',mode!=='list');$('#zoomBox').classList.toggle('hide',mode!=='map')});
$('#zIn').onclick=()=>{zoom=Math.min(zoom*1.3,fitZoom()*5);renderPlan()};
$('#zOut').onclick=()=>{zoom=Math.max(zoom/1.3,fitZoom());renderPlan()};
$('#zFit').onclick=()=>{zoom=fitZoom();renderPlan()};
/* 두 손가락 확대 */
(function(){const el=$('#mapScroll');let d0=0,z0=0;
  el.addEventListener('touchstart',e=>{if(e.touches.length===2){d0=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);z0=zoom}},{passive:true});
  el.addEventListener('touchmove',e=>{if(e.touches.length===2&&d0){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);zoom=Math.min(Math.max(z0*d/d0,fitZoom()),fitZoom()*5);renderPlan()}},{passive:true});
  el.addEventListener('touchend',()=>d0=0);})();


/* ---------- 뒤로가기(폰 뒤로 버튼) : 화면 전환·시트·모달마다 기록을 쌓고, 뒤로 누르면 하나씩 닫힘 ---------- */
const NAV=[];let navStale=0;
function navPush(name,close){if(NAV.length&&NAV[NAV.length-1].name===name){NAV[NAV.length-1].close=close;return}NAV.push({name,close});try{history.pushState({expo:NAV.length},'')}catch(e){}}
function navPop(name){const i=NAV.map(x=>x.name).lastIndexOf(name);if(i<0)return false;if(i===NAV.length-1){try{history.back();return true}catch(e){}}NAV.splice(i,1);navStale++;return false}
window.addEventListener('popstate',()=>{const t=NAV.pop();if(t){try{t.close()}catch(e){}return}
  if(location.hash==='#admin')return;
  if(view!=='home'){go('home',true);return}
  if(navStale>0){navStale--;if(navStale>0){try{history.back()}catch(e){}}}});

/* ---------- 부스 상세 (소개 카드) ---------- */
let cur=null;
function openBooth(code){
  const b=S.booths(day).find(x=>x.code===code); if(!b||!b.c)return;
  cur=code; const k=key(day,code), st=me.stamps[k], cons=b.type==='consult', c=b.c, i=introOf(c), C=cfg();
  const docs=C.introDocs[c.id], lead=S.leads().find(l=>l.uid===me.uid&&l.cid===c.id);
  const sites=(c.sites&&c.sites.length?c.sites:(c.site?[c.site]:[]));
  const sh=$('#sheet');
  sh.innerHTML=`<div class="awning ${cons?'coral':''}"></div><button class="x" id="shX" aria-label="닫기">×</button>
  <div class="sh">
    <div class="zone ${cons?'c':''}">${cons?'상담 코너':'시연 부스'} · ${dObj().label} ${dObj().dowKo}</div>
    <span class="dcode ${cons?'c':''}">${code}</span>
    <div class="dsv">${esc(c.service)}</div>
    <div class="dco">${esc(c.company)}</div>
    ${cons?'<div class="here">오늘도 여기 있어요 · 1:1 상담</div>':''}${crossNote(b)?`<div class="here" style="background:#fff;color:var(--coral2);border:2px solid var(--coral2)">${esc(crossNote(b))}</div>`:''}
    <div class="dintro">${esc(i.intro)}</div>
    ${i.features.length?`<div class="feat">${i.features.slice(0,3).map(f=>`<span>${esc(f)}</span>`).join('')}</div>`:''}
    <dl class="kv">${i.target?`<dt>대상</dt><dd>${esc(i.target)}</dd>`:''}<dt>교과</dt><dd>${esc(i.subjects||c.tag)}</dd><dt>분류</dt><dd>${esc(c.category)}</dd></dl>
    <div class="links">${sites.map((u,n)=>`<a class="btn o sm" href="${esc(u)}" target="_blank" rel="noopener">웹사이트${sites.length>1?' '+(n+1):''} ↗</a>`).join('')}${docs?`<a class="btn o sm" href="${esc(docs)}" target="_blank" rel="noopener">소개 자료 ↗</a>`:''}</div>
  </div>
  <div class="box">
    <h4>${cons?`상담 스탬프 <span class="small" style="margin:0">스탬프 ${+C.consultWeight||1}개 몫</span>`:'체험 스탬프'}</h4>
    ${st?`<div class="gotcandy"><span class="candy big ${cons?'shine':''}" style="--c:${cons?ZC.consult:tagColor(c.tag)}"><b><i>${code}</i></b></span><div><div class="t">${cons?'상담 스탬프 받았어요!':'받았어요!'}</div><div class="small" style="margin:0">${new Date(st.t).toTimeString().slice(0,5)} · 스탬프판에 쾅</div></div></div>`
    :`<div class="qr"><input id="qrIn" placeholder="QR 아래 코드 4자리" autocomplete="off" maxlength="4"><button id="qrOk">확인</button></div>
      <div class="row2"><button class="btn o" id="scanBtn">QR 찍는 법</button>${TESTMODE?'<button class="btn c" id="stampBtn">테스트: 바로 받기</button>':''}</div>
      <div class="small">${earnText()}</div>`}
  </div>
  ${cons&&C.leadOn?`<div class="box" id="leadBox" style="border:2px solid var(--coral2);background:#fff6f4">${leadHtml(c,lead)}</div>`:''}
  ${C.reviewOn?`<div class="box" id="noteBox" style="border:0;padding:0;background:transparent">${noteHtml(k)}</div>`:''}
  <div id="consultSlot"></div>
  ${cons&&!window.ExpoConsult?`<div class="box"><h4>상담 신청</h4><button class="btn ${me.consult[k]?'o':'c'}" id="wishBtn">${me.consult[k]?'상담 희망 표시함 ✓ (취소)':'상담하고 싶어요'}</button><div class="small">업체에 '상담 희망' 숫자만 알려요. 개인정보는 가지 않아요.</div></div>`:''}
  ${!cons&&C.leadOn?`<div class="box" id="leadBox">${leadHtml(c,lead)}</div>`:''}`;
  sh.scrollTop=0; sh.classList.add('on'); $('#ov').classList.add('on');navPush('sheet',closeSheetNow);
  $('#shX').onclick=closeSheet;
  if(!st){
    if($('#stampBtn'))$('#stampBtn').onclick=e=>giveCandy(b,e);
    $('#scanBtn').onclick=()=>toast('휴대폰 기본 카메라로 부스 QR을 비추면 바로 받아요');
    $('#qrOk').onclick=e=>{const v=$('#qrIn').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(!v)return toast('QR 아래 코드 4자리를 입력해 주세요');
      if(v===S.stampTok(code))giveCandy(b,e);else toast('코드가 달라요. QR 아래 4자리를 확인해 주세요')};
  }
  if(C.reviewOn)bindNote(k,c);
  if(window.ExpoConsult)window.ExpoConsult.mountBooth(b,$('#consultSlot'));
  if(cons&&$('#wishBtn'))$('#wishBtn').onclick=()=>{const on=!me.consult[k];if(on)me.consult[k]={t:Date.now(),cid:c.id};else delete me.consult[k];save();
    S.addLog({type:on?'consult':'unconsult',uid:me.uid,day,code,cid:c.id});toast(on?'상담 희망을 전했어요':'취소했어요');openBooth(code);renderAll(true)};
  if(C.leadOn)bindLead(c,lead);
}
function stampFx(code){const el=$('#stampFx');if(!el)return;el.innerHTML=`<div class="sf"><b>방문</b><span>${esc(code)}</span><i>2026 EDUTECH</i></div>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1150)}
function giveCandy(b,e){
  const k=key(day,b.code);me.stamps[k]={t:Date.now(),cid:b.c.id};save();
  S.addLog({type:'visit',uid:me.uid,day,code:b.code,cid:b.c.id});
  const r=e&&e.target.getBoundingClientRect();sparkle(r?r.left+r.width/2:null,r?r.top:null,22);
  const tot=candies(),n=cfg().stampsPerSpin;stampFx(b.code);buzz(35);sfx('stamp');if(tot%n===0)setTimeout(()=>sfx('coin'),380);
  toast(tot%n===0?`스탬프 ${tot}개! 뽑기권이 생겼어요`:'체험 스탬프 쾅!');
  openBooth(b.code);renderAll(true);
  const demoN=Object.keys(me.stamps).filter(x=>x.startsWith(day)&&!isCons(x)).length;
  if(!me.nudged&&demoN>=3&&S.booths(day).some(x=>x.type==='consult'&&x.c)){me.nudged=true;save();setTimeout(nudge,1600)}
  if(cfg().reviewOn){setTimeout(()=>{const nb=$('#noteBox');if(nb)nb.scrollIntoView({behavior:'smooth',block:'center'})},250)}
}
function nudge(){
  const cs=S.booths(day).filter(x=>x.type==='consult'&&x.c&&!me.stamps[key(day,x.code)]);if(!cs.length)return;
  const el=document.createElement('div');el.className='nudge';
  el.innerHTML=`<b>근처 상담 코너 들러볼까요?</b><span>${cs.slice(0,2).map(x=>x.code+' '+esc(x.c.company)).join(' · ')} · 상담 스탬프는 ${+cfg().consultWeight||1}개 몫!</span><div class="arow"><button class="go">가 볼래요</button><button class="no">닫기</button></div>`;
  document.body.appendChild(el);el.querySelector('.no').onclick=()=>el.remove();el.querySelector('.go').onclick=()=>{el.remove();closeSheet();filter='consult';go('map')};
}
function closeSheetNow(){$('#sheet').classList.remove('on');if(!$('#hello').classList.contains('on'))$('#ov').classList.remove('on')}
function closeSheet(){if(!$('#sheet').classList.contains('on'))return;if(!navPop('sheet'))closeSheetNow()}
$('#ov').onclick=()=>{if(!$('#hello').classList.contains('on'))closeSheet()};

/* ---------- 체험 후기 (후기) ---------- */
let draft={};
function noteHtml(k){
  const rv=me.reviews[k], Q=cfg().reviewQs, C=cfg();
  draft=JSON.parse(JSON.stringify(rv?rv.a:{}));
  return `<div class="receipt"><div class="rh">체험 후기 · ${k.split('|')[1]}${rv?' · 남김 완료':''}</div>
  <div style="font:400 17px var(--pop);text-align:center;color:var(--navy)">${rv?'남겨 주신 후기, 고마워요!':'10초 후기 남기기'}</div>
  ${!rv&&C.reviewBonus?`<div class="small" style="text-align:center;margin-top:2px">후기를 남기면 보너스 스탬프 +1</div>`:''}
  ${Q.map(q=>`<div class="rq">${esc(q.title)}</div>`+(
    q.type==='stars'?`<div class="stars" data-q="${q.id}">${[1,2,3,4,5].map(n=>`<button data-v="${n}" class="${n<=(draft[q.id]||0)?'on':''}">★</button>`).join('')}</div>`:
    q.type==='chips'?`<div class="chips" data-q="${q.id}">${q.options.map(o=>`<button class="chip ${(draft[q.id]||[]).includes(o)?'on':''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:
    q.type==='choice'?`<div class="chips" data-q="${q.id}" data-one="1">${q.options.map(o=>`<button class="chip ${draft[q.id]===o?'on':''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:
    `<input class="inp" data-q="${q.id}" maxlength="60" placeholder="좋았던 점이나 궁금한 점 한 줄" value="${esc(draft[q.id]||'')}">`)).join('')}
  <button class="btn n" id="noteBtn" style="margin-top:12px">${rv?'후기 고치기':'후기 남기기'}</button></div>`;
}
function bindNote(k,c){
  $$('#noteBox .stars').forEach(g=>g.querySelectorAll('button').forEach(x=>x.onclick=()=>{draft[g.dataset.q]=+x.dataset.v;g.querySelectorAll('button').forEach(y=>y.classList.toggle('on',+y.dataset.v<=+x.dataset.v))}));
  $$('#noteBox .chips').forEach(g=>g.querySelectorAll('button').forEach(x=>x.onclick=()=>{const q=g.dataset.q,v=x.dataset.v;
    if(g.dataset.one){draft[q]=v;g.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x))}
    else{const a=draft[q]||[];const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);draft[q]=a;x.classList.toggle('on')}}));
  $$('#noteBox input[data-q]').forEach(x=>x.oninput=()=>draft[x.dataset.q]=x.value.trim());
  $('#noteBtn').onclick=e=>{
    if(!Object.values(draft).some(v=>Array.isArray(v)?v.length:v))return toast('하나만 골라 주셔도 충분해요');
    const first=!me.reviews[k];
    me.reviews[k]={a:draft,cid:c.id,t:Date.now()};save();
    S.addLog({type:first?'review':'review-edit',uid:me.uid,day,code:k.split('|')[1],cid:c.id,a:draft});sfx('note');buzz(25);
    const r=e.target.getBoundingClientRect();sparkle(r.left+r.width/2,r.top,16);beep([[660,.1],[990,.16]]);
    toast(first&&cfg().reviewBonus?'후기 고마워요! 보너스 스탬프 +1':'후기 고마워요!');openBooth(k.split('|')[1]);renderAll(true)};
}

/* ---------- 업체 자료·연락 받기 (선택, 업체 제공용 · 추첨 연락처와 분리) ---------- */
function leadHtml(c,lead){
  if(lead)return `<h4>자료·연락 받기</h4><div class="small" style="margin:0">${esc(c.company)}에 자료·연락 요청을 보냈어요. (${esc(lead.contact)})</div><button class="btn o" id="leadCancel" style="margin-top:8px">요청 취소</button>`;
  return `<h4>자료·연락 받기 <span class="small" style="margin:0">(원할 때만)</span></h4>
  <label class="check"><input type="checkbox" id="leadOn"> 이 업체에서 자료·연락을 받고 싶어요</label>
  <div id="leadForm" class="hide">
    <div class="fld" style="margin-top:8px"><input class="inp" id="leadName" placeholder="이름" maxlength="12" value="${esc(me.name)}"></div>
    <div class="fld" style="margin-top:6px"><input class="inp" id="leadContact" placeholder="휴대폰 또는 이메일"></div>
    <div class="consent">${esc(cfg().consentText.replaceAll('{업체}',c.company))}</div>
    <label class="check"><input type="checkbox" id="leadAgree"> 위 내용을 읽었고 ${esc(c.company)}에 제공하는 데 동의해요</label>
    <button class="btn t" id="leadBtn" style="margin-top:10px">요청 보내기</button>
    <div class="small">추첨 응모 연락처와는 따로 보관하며 업체에는 이 정보만 전달돼요.</div>
  </div>`;
}
function bindLead(c,lead){
  if(lead){$('#leadCancel').onclick=()=>{S.saveLeads(S.leads().filter(l=>!(l.uid===me.uid&&l.cid===c.id)));toast('요청을 취소했어요');openBooth(cur)};return}
  $('#leadOn').onchange=e=>$('#leadForm').classList.toggle('hide',!e.target.checked);
  $('#leadBtn').onclick=()=>{
    const name=$('#leadName').value.trim(),ct=$('#leadContact').value.trim();
    if(!name||!ct)return toast('이름과 연락처를 적어 주세요');
    if(!/^[0-9\-\s+]{9,}$/.test(ct)&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ct))return toast('휴대폰 번호나 이메일 형식을 확인해 주세요');
    if(!$('#leadAgree').checked)return toast('동의해 주셔야 업체에 전달돼요');
    const l=S.leads();l.push({uid:me.uid,cid:c.id,company:c.company,service:c.service,name,contact:ct,level:me.level,day,t:Date.now(),consent:cfg().consentText.replaceAll('{업체}',c.company)});S.saveLeads(l);
    toast(`${c.company}에 전달할게요`);openBooth(cur);
  };
}

/* ---------- 가챠 / 룰렛 ---------- */
let busy=false, rot=0;
function renderGacha(){
  const c=cfg(),pz=S.prizeList(c),cap=spinCap()&&!hasSpecial(),ck=cap?0:(spinCap()?1:coins()),rl=c.eventStyle==='roulette';
  {const tb=$('#testBar');if(tb)tb.classList.toggle('hide',!TESTMODE)}
  $('#navGacha').firstChild.textContent=evName();
  $('#coinK').textContent='내 뽑기권';
  $('#coinV').textContent=ck+'장';
  $('#coinR').textContent=`스탬프 ${c.stampsPerSpin}개 = 뽑기권 1장 · 지금 스탬프 ${candies()}개`;
  $('#gachaBox').classList.toggle('hide',rl);$('#rouletteBox').classList.toggle('hide',!rl);$('#spinWrap').classList.toggle('hide',!rl);
  const left=c.stampsPerSpin-candies()%c.stampsPerSpin;
  const need=left===1?'스탬프 1개만 더 모으면 뽑기권이 생겨요':`스탬프 ${left}개 더 모으면 뽑기권 1장`;
  if(!rl){if(!busy)$('#dome').innerHTML=CANS.map((x,i)=>`<div class="vc"><div class="can ${x[3]?'lt':''}" data-i="${i}" style="--c:${x[2]}"><span><small>${x[0]}</small><b>${x[1]}</b></span></div></div>`).join('');
    $('#vmCoin').textContent=ck;$('#vmPush').disabled=!ck||busy;$('#vmPushSub').textContent=cap?'오늘은 여기까지':(hasSpecial()?'스페셜 뽑기권으로 뽑기':(ck?'뽑기권 1장으로 뽑기':'뽑기권이 필요해요'));
    $('#vmMsg').textContent=cap?`하루 ${c.maxSpins}번까지 뽑을 수 있어요. 내일 또 만나요`:(ck?'PUSH를 누르면 뽑기가 시작돼요':need)}
  else{const seg=360/pz.length;$('#wheel').style.background=`conic-gradient(${pz.map((p,i)=>`${p.color} ${i*seg}deg ${(i+1)*seg}deg`).join(',')})`;
    $('#wheel').innerHTML=pz.map((p,i)=>`<div class="wl" style="transform:rotate(${i*seg+seg/2-90}deg)">${esc(p.name)}</div>`).join('')}
  $('#spinBtn').disabled=!ck||busy;
  $('#spinBtn').textContent=ck?'룰렛 돌리기':need;
  /* 경품 수령: 운영진이 확인 번호를 눌러 '받음' 처리(같은 화면 두 번 못 쓰게) */
  const noGift=s=>s.prize==='한 번 더!'||s.prize===cfg().consolName||/다음 기회/.test(s.prize);
  const h=me.spins.slice().reverse().map(s=>`<div class="hi"><span>${new Date(s.t).toTimeString().slice(0,5)} · ${s.special?'스페셜 뽑기':(s.style==='roulette'?'룰렛':'경품 뽑기')}</span><b>${esc(s.prize)}</b>${noGift(s)?'':(s.given?`<em class="gv ok">받음 ${new Date(s.given).toTimeString().slice(0,5)}</em>`:`<button class="gv" data-give="${s.t}">운영진 확인</button>`)}</div>`).join('');
  $('#hist').innerHTML=h;$('#myHist').innerHTML=h||`<div class="hi"><span>아직 뽑은 기록이 없어요</span></div>`;
  $$('[data-give]').forEach(b=>b.onclick=()=>{const pin=prompt('운영진 확인 번호를 입력해 주세요 (운영진이 눌러요)');if(pin==null)return;
    if(String(pin).trim()!==String(cfg().staffPin)){toast('확인 번호가 달라요');return}
    const s=me.spins.find(x=>String(x.t)===b.dataset.give);if(!s)return;s.given=Date.now();save();S.addLog({type:'given',uid:me.uid,day,prize:s.prize});toast('수령 확인 완료');renderGacha()});
  renderSpecial();
}
/* 경품 뽑기: 서버의 '나간 수'를 보고 남은 재고 안에서만 당첨(재고 0이면 안 나옴). 연결이 안 되면 꽝(응원) */
const hmMin=()=>{const n=S.kstNow();return +n.slice(11,13)*60+ +n.slice(14,16)};
function giftAvail(C,d){const day=drawDay();const frac=C.pace&&day===today?Math.max(.15,Math.min(1,(hmMin()-600)/420+.15)):1;
  return C.gifts.slice(0,8).map((g,i)=>{const tot=+(g.qty&&g.qty[day])||0,gv=+d['g'+i]||0;return Math.max(0,Math.min(tot,Math.ceil(tot*frac))-gv)})}
function chooseKey(C,d){const day=drawDay();const av=giftAvail(C,d),left=C.gifts.slice(0,8).reduce((n,g,i)=>n+Math.max(0,(+(g.qty&&g.qty[day])||0)-(+d['g'+i]||0)),0);
  const spun=C.gifts.slice(0,8).reduce((n,g,i)=>n+(+d['g'+i]||0),0)+(+d.c||0),N=(+C.expectV||0)*(+C.expectS||0),remain=Math.max(N-spun,left,1);
  let r=Math.random()*remain;for(let i=0;i<av.length;i++){r-=av[i];if(r<0)return 'g'+i}return 'c'}
function chooseSpecial(C,d){const day=drawDay();let av=giftAvail(C,d);if(!av.some(Boolean))av=C.gifts.slice(0,8).map((g,i)=>Math.max(0,(+(g.qty&&g.qty[day])||0)-(+d['g'+i]||0)));
  const tot=av.reduce((x,y)=>x+y,0);if(!tot)return 'c';let r=Math.random()*tot;for(let i=0;i<av.length;i++){r-=av[i];if(r<0)return 'g'+i}return 'c'}
async function drawPrize(special){const C=cfg(),SY=window.ExpoSync,day=drawDay();let key='c';const pick=special&&C.specialNoLose?chooseSpecial:chooseKey;
  if(TESTMODE){let d={};try{if(SY&&SY.ok&&SY.stock)d=await Promise.race([SY.stock.get(day),new Promise(r=>setTimeout(()=>r({}),2500))])}catch(e){}key=pick(C,d||{})}  /* 테스트 주소에서는 실제 재고를 줄이지 않음 */
  else if(SY&&SY.ok&&SY.stock){try{key=await Promise.race([SY.stock.draw(day,d=>pick(C,d)),new Promise((_,rej)=>setTimeout(()=>rej(new Error('slow')),3500))])}catch(e){if(special)return null;key='c';try{SY.stock.bump(day,'c')}catch(_){}}}
  else if(special)return null;
  if(key==='c')return (!special&&Math.random()*100<(+C.againPct||0))?'한 번 더!':C.consolName;
  const g=C.gifts[+key.slice(1)];return g?g.name:C.consolName}
$('#spinBtn').onclick=async()=>{
  const sp=hasSpecial();if(busy||!coins()||(spinCap()&&!sp))return;busy=true;$('#spinBtn').disabled=true;$('#vmPush').disabled=true;$('#prize').classList.remove('on');
  const c=cfg(),gch=c.eventStyle!=='roulette';
  /* 누르는 순간 바로 소리·움직임(서버 응답을 기다리지 않음) */
  sfx('push');buzz(20);if(gch){$('#vm').classList.add('go');$('#vmMsg').textContent='덜컹, 내려오는 중…'}
  const pz=S.prizeList(c),pname=await drawPrize(sp);
  if(pname==null){busy=false;$('#vm').classList.remove('go');renderGacha();toast('연결이 잠깐 끊겼어요. 스페셜 뽑기는 연결된 뒤에 눌러 주세요');return}
  const p={name:pname},idx=Math.max(0,pz.findIndex(x=>x.name===pname));
  const finish=()=>{busy=false;me.spins.push({t:Date.now(),prize:p.name,day:drawDay(),style:c.eventStyle,special:sp||undefined,test:TESTMODE||undefined});if(sp)me.special.used=true;save();S.addLog({type:'spin',uid:me.uid,day:drawDay(),prize:p.name,kind:sp?'special':'normal'});
    $('#prizeP').textContent=p.name;{const ps=$('#prizeS'),ng=p.name==='한 번 더!'||p.name===c.consolName;if(ps)ps.textContent=p.name==='한 번 더!'?'뽑기권이 한 장 더 생겼어요. 한 번 더 눌러 보세요':(ng?(sp?'준비한 경품이 모두 나갔어요. 추첨 응모는 그대로예요':'부스를 더 돌면 또 뽑을 수 있어요'):'운영 부스에서 이 화면을 보여 주세요')}$('#prize').classList.add('on');setTimeout(()=>{try{$('#prize').scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}},80);const r=$('#prize').getBoundingClientRect();{const ng=p.name===c.consolName;if(p.name==='한 번 더!')sfx('again');else if(ng)sfx('lose');else{sfx('win');buzz([60,40,60,40,120]);sparkle(r.left+r.width/2,r.top+20,34)}}renderGacha();renderHome()};
  if(c.eventStyle==='roulette'){$('#prizeK').textContent='룰렛 선물';const seg=360/pz.length;rot=rot-rot%360+360*6+(360-(idx*seg+seg/2));$('#wheel').style.transform=`rotate(${rot}deg)`;setTimeout(finish,4300);return}
  const vm=$('#vm'),cans=$$('#dome .can'),ci=Math.floor(Math.random()*cans.length),can=cans[ci],out=$('#outcap'),cn=CANS[ci];
  out.className='vm-can'+(cn[3]?' lt':'');out.style.setProperty('--c',cn[2]);out.textContent=cn[1];void out.offsetWidth;
  $('#vmPush').disabled=true;$('#vmMsg').textContent='덜컹, 내려오는 중…';$('#prizeK').textContent=sp?'스페셜 뽑기 결과':'뽑기 결과';
  setTimeout(()=>{can&&can.classList.add('pick');sfx('rattle')},250);
  setTimeout(()=>{if(can){can.classList.remove('pick');can.classList.add('gone')}},750);
  setTimeout(()=>{vm.classList.remove('go');out.classList.add('drop');vm.classList.add('thud');sfx('drop');buzz([40,30,60])},1200);
  setTimeout(()=>{vm.classList.remove('thud');finish()},2000);
};
$('#vmPush').onclick=()=>$('#spinBtn').click();
{const tc=$('#testCoin');if(tc)tc.onclick=()=>{me.testCoins=(+me.testCoins||0)+1;save();renderGacha();renderHome();toast('테스트 뽑기권 +1')}}

/* ---------- 설문 혜택: 스페셜 뽑기권 1장(즉시) + 추첨 응모 ---------- */
let sAns={};
function renderSpecial(){
  const c0=cfg(),c=Object.assign({},c0,{surveyMode:(c0.surveyMode==='external'&&!c0.surveyUrl)?'inapp':c0.surveyMode}),el=$('#specialIn');
  const spLine=me.special?(me.special.used?'<div class="small" style="margin:6px 0 0;text-align:center">스페셜 뽑기는 이미 썼어요.</div>':'<button class="btn c" id="spGo" style="margin:8px 0 0">스페셜 뽑기권 쓰러 가기 ↑</button>'):'';
  if(me.raffleNo){el.innerHTML=`<div class="t" style="text-align:center">설문 고마워요!</div><div style="text-align:center;margin-top:8px"><div class="lbl">추첨 응모 번호</div><div style="font:400 34px var(--pop);color:var(--coral2)">${esc(me.raffleNo)}</div><div class="small">응모 완료. 당첨되면 현장에서 알려 드려요.</div></div>${spLine}`;
    {const g=$('#spGo');if(g)g.onclick=()=>$('#vm').scrollIntoView({behavior:'smooth',block:'center'})}return}

  const step=me.surveyDone?2:1;
  const spOn=cfg().specialOn;let h=`<div class="t">${spOn?'설문 1분 → 바로 뽑기 + 추첨':'설문 1분 → 추첨 응모'}</div><div class="small" style="margin-top:2px">${spOn?'설문을 내면 스페셜 뽑기권 1장이 바로 생기고, 경품 추첨에도 응모돼요.':'설문에 참여하면 경품 추첨에 응모돼요.'}</div>
  <div class="steps"><span class="${step>=1?'on':''}">① 설문</span><span class="${step>=2?'on':''}">② ${spOn?'스페셜 뽑기 + ':''}추첨 응모</span></div>`;
  if(step===1){
    if(c.surveyMode==='external'){
      h+=`<button class="btn n" id="svGo" ${c.surveyUrl?'':'disabled'}>${c.surveyUrl?'설문 하러 가기 ↗':'설문 링크를 곧 열어요'}</button>
      <label class="check" style="margin-top:10px"><input type="checkbox" id="svDone" ${me.surveyOpened?'':'disabled'}> 설문 제출했어요${me.surveyOpened?'':' <span class="small" style="margin:0">(설문을 연 뒤에 체크돼요)</span>'}</label>`;
    }else{
      h+=c.surveyQs.map(q=>`<div class="sq"><div class="qt">${esc(q.title)}${q.required?'':' <span class="small">(선택)</span>'}</div>${
        q.type==='scale5'?`<div class="scale" data-q="${q.id}">${[1,2,3,4,5].map(n=>`<button data-v="${n}" class="${sAns[q.id]===n?'on':''}">${n}</button>`).join('')}</div>`:
        q.type==='choice'?`<div class="chips" data-q="${q.id}">${q.options.map(o=>`<button class="chip ${sAns[q.id]===o?'on':''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:
        `<textarea class="inp" data-q="${q.id}" maxlength="200">${esc(sAns[q.id]||'')}</textarea>`}</div>`).join('')+`<button class="btn n" id="svSubmit" style="margin-top:14px">설문 제출</button>`;
    }
  }else{
    h+=`<div class="fld"><input class="inp" id="rfName" maxlength="12" placeholder="이름 또는 닉네임" value="${esc(me.name)}"></div>
      <div class="fld" style="margin-top:6px"><input class="inp" id="rfTel" inputmode="tel" placeholder="연락처 (선택 · 당첨 안내에만 사용)"></div>
      <div class="small">추첨 연락처는 당첨 안내에만 쓰고 행사 후 파기해요. 업체에는 절대 가지 않아요.</div>
      <button class="btn c" id="rfBtn" style="margin-top:10px">추첨 응모하기</button>${spLine}`;
  }
  el.innerHTML=h;
  {const g=$('#spGo');if(g)g.onclick=()=>$('#vm').scrollIntoView({behavior:'smooth',block:'center'})}
  if(step===1&&c.surveyMode==='external'){
    if(c.surveyUrl)$('#svGo').onclick=()=>{window.open(c.surveyUrl,'_blank','noopener');me.surveyOpened=true;save();setTimeout(renderSpecial,400)};
    $('#svDone').onchange=e=>{if(e.target.checked){me.surveyDone=true;save();grantSpecial();S.addLog({type:'survey',uid:me.uid,day,mode:'external'});renderSpecial();renderHome()}};
  }
  if(step===1&&c.surveyMode==='inapp'){
    $$('#specialIn .scale').forEach(g=>g.querySelectorAll('button').forEach(x=>x.onclick=()=>{sAns[g.dataset.q]=+x.dataset.v;g.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x))}));
    $$('#specialIn .chips').forEach(g=>g.querySelectorAll('button').forEach(x=>x.onclick=()=>{sAns[g.dataset.q]=x.dataset.v;g.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x))}));
    $$('#specialIn textarea').forEach(x=>x.oninput=()=>sAns[x.dataset.q]=x.value.trim());
    $('#svSubmit').onclick=()=>{const miss=c.surveyQs.find(q=>q.required&&!sAns[q.id]);if(miss)return toast(`'${miss.title}' 한 칸만 더!`);
      S.addSurvey({uid:me.uid,level:me.level,day,t:Date.now(),a:sAns});me.surveyDone=true;save();grantSpecial();S.addLog({type:'survey',uid:me.uid,day,mode:'inapp'});renderSpecial();renderHome()};
  }
  if(step===2)$('#rfBtn').onclick=e=>{const name=$('#rfName').value.trim();if(!name)return toast('이름이나 닉네임을 적어 주세요');
    const list=S.raffle();const no='R-'+String(list.length+1).padStart(4,'0');
    list.push({no,uid:me.uid,name,level:me.level,tel:$('#rfTel').value.trim(),day,t:Date.now(),test:false});S.saveRaffle(list);
    me.raffleNo=no;me.name=me.name||name;save();const r=e.target.getBoundingClientRect();sparkle(r.left+r.width/2,r.top,30);sfx('win');renderSpecial();renderHome()};
}

/* ---------- 내 후기함 ---------- */
let myPane='rev',myAll=false;
function renderMy(){
  const C=cfg(),Q=C.reviewQs,bs=S.booths(day),has=code=>!!me.stamps[key(day,code)];
  const As=Array.from({length:28},(_,i)=>'A-'+(i+1)),Bs=Array.from({length:6},(_,i)=>'B-'+(i+1));
  const openA=bs.filter(b=>b.type==='demo'&&b.c).length||28,doneA=As.filter(has).length,doneB=Bs.filter(has).length,pct=Math.min(1,doneA/openA),R=33,CIR=2*Math.PI*R;
  const cell=code=>{const b=bs.find(x=>x.code===code),on=has(code);return `<button class="mb-c ${on?'on':''} ${b&&b.c?'':'off'}" data-open="${code}" style="--r:${[-5,4,-2,6,0,-4][(+code.slice(2))%6]}deg" aria-label="${code}${on?' 방문함':''}">${code.slice(2)}</button>`};
  const ck=coins(),n=C.stampsPerSpin,left=n-candies()%n;
  $('#myBoard').innerHTML=`<div class="mb-top"><div class="mb-ring"><svg viewBox="0 0 78 78"><circle cx="39" cy="39" r="${R}" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="8"/><circle cx="39" cy="39" r="${R}" fill="none" stroke="#E57B73" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(CIR*pct).toFixed(1)} ${CIR.toFixed(1)}"/></svg><b>${doneA}<small>/${openA}</small></b></div>
    <div class="mb-tx"><div class="t">${dObj().label} ${dObj().dowKo} 스탬프판</div><div class="s">방문 ${doneA+doneB}곳${bonus()?` + 후기 ${bonus()}건`:''} = 스탬프 ${candies()}개 · 뽑기권 ${ck}장<br>칸을 누르면 그 부스 소개가 열려요</div></div></div>
    <div class="mb-grid">${As.map(cell).join('')}</div>
    <div class="mb-lbl">상담 코너 ${doneB}/6</div><div class="mb-grid b">${Bs.map(c=>cell(c).replace('>'+c.slice(2)+'<','>B-'+c.slice(2)+'<')).join('')}</div>`;
  $$('#myBoard [data-open]').forEach(x=>x.onclick=()=>{const b=bs.find(y=>y.code===x.dataset.open);if(b&&b.c)openBooth(b.code);else toast('이 자리는 곧 공개돼요')});
  /* 체험 후기: 접힌 카드, 최근 3개 + 더보기 */
  const rs=Object.entries(me.reviews).sort((a,b)=>b[1].t-a[1].t),show=myAll?rs:rs.slice(0,3);
  $('#myReviews').innerHTML=rs.length?show.map(([k,v])=>{const co=S.company(v.cid)||{},d=B.dates.find(x=>x.iso===k.split('|')[0]),sq=Q.find(q=>q.type==='stars'),sv=sq&&v.a[sq.id];
    return `<div class="rv"><button><span class="cd">${k.split('|')[1]}</span><span class="nm">${esc(co.service||'')}</span>${sv?`<span class="st">${'★'.repeat(sv)}</span>`:''}<span class="ar">▼</span></button>
    <div class="bd2"><div style="color:#8a8fa8;font-size:11.5px">${d?d.label:''} ${new Date(v.t).toTimeString().slice(0,5)} · ${esc(co.company||'')}</div>${Q.map(q=>{const a=v.a[q.id];if(a==null||a===''||(Array.isArray(a)&&!a.length)||q.type==='stars')return'';return `<div><b>${esc(q.title)}</b> ${esc(Array.isArray(a)?a.join(', '):a)}</div>`}).join('')}</div></div>`}).join('')
    +(rs.length>3&&!myAll?`<button class="rv-more" id="rvMore">더보기 (${rs.length-3}장 더)</button>`:'')
    :`<div class="empty" style="margin:0 14px;width:calc(100% - 28px)">부스에서 스탬프를 받고 후기를 남겨 보세요</div>`;
  $$('#myReviews .rv>button').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
  {const mb=$('#rvMore');if(mb)mb.onclick=()=>{myAll=true;renderMy()}}
  /* 코스·상담 */
  const cr=me.course&&me.course.day===day?me.course:null,cx=(window.ExpoConsult&&window.ExpoConsult.mine?window.ExpoConsult.mine():[]).filter(r=>r.day===day&&r.status!=='cancel');
  const CST={wait:'확인 중',ok:'확정',no:'어려워요',done:'완료'};
  $('#myPlan').innerHTML=`<div class="myplan"><div class="ph2">내 코스</div>${cr?cr.codes.map((code,i)=>{const b=bs.find(x=>x.code===code);if(!b||!b.c)return'';return `<button class="row" data-open="${code}"><span class="cd">${i+1} · ${code}</span><span>${esc(shortSv(b.c))}</span>${has(code)?'<em>방문함</em>':''}</button>`}).join('')+`<button class="btn t" id="myCourseMap" style="margin:4px 0 0">지도에서 코스 보기</button>`:`<div class="none">아직 코스가 없어요. 홈의 '나는 어디로 가지?'나 '키워드로 찾기'에서 만들 수 있어요.</div>`}
    <div class="ph2">상담 요청</div>${cx.length?cx.map(r=>`<div class="row"><span class="cd">${r.status==='ok'?esc(r.booth+' '+r.at):esc(r.want||'')}</span><span>${esc(r.gservice||r.service||'운영진 매칭')}</span><em>${CST[r.status]||''}</em></div>`).join(''):`<div class="none">아직 상담 요청이 없어요.</div>`}
    <button class="btn o" id="myCons" style="margin:4px 0 0">1:1 상담 예약하러 가기</button></div>`;
  $$('#myPlan [data-open]').forEach(x=>x.onclick=()=>openBooth(x.dataset.open));
  {const b1=$('#myCourseMap');if(b1)b1.onclick=()=>{filter='course';go('map')};$('#myCons').onclick=()=>{go('home');setTimeout(()=>fold('consult',true),150)}}
  $('#myInfo').innerHTML=`<div class="lbl">NAME</div><div style="font:400 20px var(--pop)">${esc(me.name||'-')} · ${esc(me.level||'-')}</div>
    <div class="small">스탬프 ${candies()}개 · 후기 ${Object.keys(me.reviews).length}건 · ${me.raffleNo?'추첨 응모 '+esc(me.raffleNo):'추첨 미응모'}</div>
    <button class="btn o" id="reHello" style="margin-top:10px">이름·학교급 고치기</button>`;
  $('#reHello').onclick=hello;
  const cnt={rev:rs.length,gift:me.spins.length,plan:(cr?1:0)+cx.length};
  $$('#mySeg button').forEach(b=>{b.classList.toggle('on',b.dataset.p===myPane);const base=b.textContent.replace(/\s*\d+$/,'');b.innerHTML=esc(base)+(cnt[b.dataset.p]?`<i>${cnt[b.dataset.p]}</i>`:'');b.onclick=()=>{myPane=b.dataset.p;renderMy()}});
  $$('#v-my .mypane').forEach(p=>p.classList.toggle('hide',p.dataset.p!==myPane));
}

/* ---------- 추천 테스트 '나는 어디로 가지?' ---------- */
const QZ=[
 {id:'lv',q:'어느 학교급 선생님이세요?',o:[['초','초등'],['중','중등'],['고','고등'],['기타','특수·유치원·기타']]},
 {id:'sub',q:'주로 어떤 교과를 맡으세요?',o:[['국어','국어·독서'],['영어','영어'],['수학','수학'],['과학','과학'],['정보','정보·코딩'],['예술','음악·미술'],['전체','담임·전 과목'],['없음','교과 없음(업무·행정)']]},
 {id:'goal',q:'오늘 가장 찾고 싶은 건?',o:[['lesson','수업 활용','교과 코스웨어·수업 도구'],['eval','평가·서논술','채점·피드백·과정중심평가'],['work','업무 경감','문서·생기부·행정'],['content','AI 콘텐츠 제작','발표자료·영상·디자인'],['code','코딩·피지컬','로봇·자율주행·하드웨어'],['heart','사회정서·독서','마음·관계·읽기']]},
 {id:'form',q:'어떻게 만나고 싶어요?',o:[['demo','시연을 직접 보고 만져 보기'],['consult','상담으로 깊게 물어보기'],['both','둘 다 좋아요']]},
 {id:'n',q:'오늘 시간은 얼마나?',o:[['3','가볍게 3곳'],['5','넉넉히 5곳']]}
];
const FLAV={
 lesson:['수업 반짝 민트맛','오늘 바로 수업에 넣을 도구를 찾는 타입. 교과 코스웨어 부스부터 들러 보세요.','#3FA9A8'],
 eval:['채점 해방 레몬맛','평가와 피드백을 가볍게 만들고 싶은 타입. 서·논술형 평가 부스가 기다려요.','#E8798A'],
 work:['칼퇴 요정 콜라맛','문서와 기록을 줄이고 학생에게 시간을 쓰고 싶은 타입.','#46558F'],
 content:['뚝딱 크리에이터 딸기맛','발표자료·영상·디자인을 빠르게 만드는 타입. AI 콘텐츠 부스로!','#E57B73'],
 code:['삐빅 로봇 소다맛','움직이는 걸 직접 만져 봐야 직성이 풀리는 타입. 코딩·피지컬 부스로!','#3FA9A8'],
 heart:['마음 포근 복숭아맛','학생 마음과 읽기를 함께 챙기는 타입. 사회정서·독서 부스가 잘 맞아요.','#E8798A']
};
let qs={},qi=0;
function openQuiz(){qs={};qi=0;$('#quiz').classList.add('on');renderQuiz();navPush('quiz',()=>$('#quiz').classList.remove('on'))}
function closeQuiz(){if(!navPop('quiz'))$('#quiz').classList.remove('on')}
function renderQuiz(){
  const el=$('#quizIn');
  if(qi<QZ.length){const q=QZ[qi];
    el.innerHTML=`<div class="qtop"><div class="dots">${QZ.map((_,i)=>`<i class="${i<=qi?'on':''}"></i>`).join('')}</div><button id="qSkip">건너뛰기</button></div>
    <div class="qq">${esc(q.q)}</div><div class="qs">${qi+1} / ${QZ.length}</div>
    <div class="opts">${q.o.map((o,i)=>`<button class="opt" data-v="${o[0]}"><i style="--c:${PAL[i%4]}"></i><span>${esc(o[1])}${o[2]?`<small>${esc(o[2])}</small>`:''}</span></button>`).join('')}</div>
    ${qi?'<button class="btn o" id="qBack" style="margin-top:16px;background:transparent;color:#fff;border-color:rgba(255,255,255,.35)">이전</button>':''}`;
    $$('#quizIn .opt').forEach(b=>b.onclick=()=>{qs[q.id]=b.dataset.v;qi++;beep([[700+qi*60,.08]]);renderQuiz()});
    $('#qSkip').onclick=closeQuiz; if(qi)$('#qBack').onclick=()=>{qi--;renderQuiz()};
    return;}
  const r=recommend(qs), f=FLAV[qs.goal]||FLAV.lesson;
  el.innerHTML=`<div class="qtop"><div class="dots">${QZ.map(()=>`<i class="on"></i>`).join('')}</div><button id="qSkip">닫기</button></div>
  <div class="result"><div class="awning sm"></div><div class="in2">
    <div class="lbl">나의 에듀테크 맛</div>
    <div style="display:flex;align-items:center;gap:10px"><div class="flav">${esc(f[0])}</div><span class="candy big" style="--c:${f[2]};flex:0 0 auto"><b></b></span></div>
    <div class="fdesc">${esc(f[1])}</div>
    <div class="lbl" style="margin-top:14px">${dObj().label} ${dObj().dowKo} 추천 부스 · 입구에서 가까운 순서</div>
    <div class="course" style="margin-top:8px">${r.map((b,i)=>`<div class="cstep"><span class="no">${i+1}</span><span class="tx"><b>${b.code} ${esc(shortSv(b.c))}</b><div>${esc(b.c.company)} · ${b.type==='consult'?'상담 코너 · ':''}${esc(introOf(b.c).features.slice(0,2).join(' · ')||b.c.tag)}</div></span></div>`).join('')}</div>
    <button class="btn c" id="qFollow" style="margin-top:12px">이 코스 따라가기</button>
    <button class="btn o" id="qAgain" style="margin-top:8px">다시 하기</button>
  </div></div>`;
  setTimeout(()=>sparkle(innerWidth/2,180,30),100);beep([[523,.1],[659,.1],[784,.2]]);
  $('#qSkip').onclick=closeQuiz;$('#qAgain').onclick=openQuiz;
  $('#qFollow').onclick=()=>{me.course={day,codes:r.map(b=>b.code),flavor:f[0],ans:qs,t:Date.now()};save();S.addLog({type:'quiz',uid:me.uid,day,flavor:f[0]});closeQuiz();filter='course';go('map');toast('지도에 코스를 그렸어요')};
}
function recommend(a){
  if(a&&a.lv&&a.lv!=='기타'&&!me.level){me.level=a.lv;save()}
  const n=+(a.n||3), bs=S.booths(day).filter(b=>b.c);
  const subMap={국어:['독서'],영어:['영어'],수학:['수학'],과학:['과학'],정보:['정보·코딩'],예술:['음악','콘텐츠 제작'],전체:['전과목','클라우드','협업·퀴즈'],없음:['업무']};
  const sc=b=>{const c=b.c,i=introOf(c),cat=c.category,f=(i.features||[]).join(' ')+' '+i.intro;let s=0;
    switch(a.goal){
      case 'lesson': if(cat.includes('교과 맞춤형'))s+=3; if(/클라우드|퀴즈/.test(cat))s+=2; break;
      case 'eval': if(cat.includes('서·논술형'))s+=5; if(/채점|평가|피드백/.test(f))s+=2; break;
      case 'work': if(cat.includes('업무'))s+=5; if(/생활기록부|세특|HWP|한글|업무/.test(f))s+=2; break;
      case 'content': if(cat.includes('콘텐츠'))s+=5; if(/영상|디자인|발표/.test(f))s+=1; break;
      case 'code': if(cat.includes('정보'))s+=5; if(cat.includes('하드웨어'))s+=2; if(/코딩|로봇/.test(f))s+=2; break;
      case 'heart': if(/사회정서|독서/.test(cat))s+=5; break; }
    if((subMap[a.sub]||[]).includes(c.tag))s+=3;
    if(a.sub==='국어'&&/국어/.test(i.subjects||''))s+=2;
    if(a.lv&&a.lv!=='기타'&&i.target){s+=i.target.includes(a.lv)?2:-2}
    if(a.form==='consult'&&b.type==='consult')s+=3; if(a.form==='demo'&&b.type==='demo')s+=1;
    return s+((parseInt(b.code.slice(2))*7)%10)/100;};
  const ranked=bs.map(b=>({b,s:sc(b)})).sort((x,y)=>y.s-x.s);
  const cons1=ranked.find(x=>x.b.type==='consult');
  let pick=ranked.filter(x=>x.b.type==='demo').slice(0,cons1?n-1:n).map(x=>x.b);
  if(cons1)pick.push(cons1.b);
  // 입구(3전시장 출입구)에서 가까운 순서로 동선 정리
  const pos=code=>{const it=F.items.find(i=>i.code===code);return it?[it.x+it.w/2,it.y+it.h/2]:[0,0]};
  const ent=F.items.find(i=>i.label==='3전시장 출입구');let cur_=ent?[ent.x+ent.w/2,ent.y]:[0,0];const out=[];
  while(pick.length){pick.sort((x,y)=>Math.hypot(...pos(x.code).map((v,i)=>v-cur_[i]))-Math.hypot(...pos(y.code).map((v,i)=>v-cur_[i])));const nx=pick.shift();out.push(nx);cur_=pos(nx.code)}
  return out;
}

/* ---------- 첫 방문 ---------- */
function hello(){
  const h=$('#hello');let lv=me.level;
  h.innerHTML=`<div class="awning"></div><div class="sh">
    <div class="zone">WELCOME</div>
    <div class="dsv" style="font-size:25px">반가워요,<br>선생님</div>
    <div class="small">부스에서 체험 스탬프를 모으면 ${cfg().eventStyle==='roulette'?'룰렛을 돌릴':'경품을 뽑을'} 수 있어요.</div>
    <div class="fld" style="margin-top:12px"><input class="inp" id="hName" maxlength="12" placeholder="이름 또는 닉네임 (선택)" value="${esc(me.name)}"></div>
    <div class="chips" id="hLv" style="margin-top:10px">${LEVELS.map(l=>`<button class="chip ${l===lv?'on':''}" data-l="${l}">${l}</button>`).join('')}</div>
    <div class="row2" style="margin-top:14px"><button class="btn o" id="hGo">그냥 둘러볼래요</button><button class="btn c" id="hQuiz">추천 코스 받기</button></div>
    <div class="small">연락처는 받지 않아요. 추첨·자료 요청 때만 원하면 적어요.</div></div>`;
  h.classList.add('on');$('#ov').classList.add('on');
  $$('#hLv button').forEach(b=>b.onclick=()=>{lv=b.dataset.l;$$('#hLv button').forEach(x=>x.classList.toggle('on',x===b))});
  /* 이름·학교급 없이도 바로 둘러볼 수 있게(강제 입력 없음). 추천 코스는 학교급만 필요 */
  const done=q=>{const n=$('#hName').value.trim();if(q&&!lv)return toast('학교급만 골라 주세요');
    const first=!me.joined;me.name=n||me.name||'';if(lv)me.level=lv;me.joined=true;save();if(first)S.addLog({type:'join',uid:me.uid,level:lv||'',day});h.classList.remove('on');$('#ov').classList.remove('on');renderAll();if(q)openQuiz()};
  $('#hGo').onclick=()=>done(false);$('#hQuiz').onclick=()=>done(true);
}

/* ---------- 탭 ---------- */
function go(v,fromPop){if(!fromPop){const has=NAV.some(x=>x.name==='view');if(v!=='home'&&!has)navPush('view',()=>go('home',true));else if(v==='home'&&has){const i=NAV.map(x=>x.name).lastIndexOf('view');if(i===NAV.length-1){try{history.back();return}catch(e){}}NAV.splice(i,1);navStale++}}
  view=v;{const sh=$('.st-head');if(sh)sh.classList.toggle('mini',v!=='home')}$('#days').classList.toggle('compact',v==='map'||v==='gacha');if(v==='map')setTimeout(()=>{try{renderGrid()}catch(e){}},30);['home','map','gacha','my'].forEach(x=>$('#v-'+x).classList.toggle('hide',x!==v));$('.hero').classList.toggle('hide',v!=='home');
  $$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===v));window.scrollTo(0,0);renderAll();
  if(v==='map'&&filter==='course'&&me.course){const it=F.items.find(i=>i.code===me.course.codes[0]);if(it)setTimeout(()=>{const s=$('#mapScroll');s.scrollTop=Math.max(0,it.y*zoom-120);s.scrollLeft=Math.max(0,it.x*zoom-100)},30)}}
$$('#nav [data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));

const earnText=()=>`부스에서 QR을 찍으면 방문 도장(스탬프) 1개 · 후기 쓰면 +1 · ${cfg().stampsPerSpin}개 모으면 경품 뽑기 1번`;
function renderAll(){window.dispatchEvent(new Event('expo-render'));$$('[data-earn]').forEach(e=>e.textContent=earnText());{const hn=$('#howN');if(hn)hn.textContent=cfg().stampsPerSpin}renderSnd();renderDays();renderHome();if(view==='map'||!$('#plan').innerHTML)renderMap();renderGacha();renderMy()}
window.addEventListener('storage',e=>{if(e.key===S.K.me)me=S.me()||me;renderAll()});
renderAll();
/* 부스 QR(?s=A-8.XXXX)로 들어오면 바로 체험 스탬프 */
const qrArrive=(()=>{const m=/[?&]s=([AB]-\d+)\.([A-Z0-9]{4})/i.exec(location.search);if(!m)return false;
  const code=m[1].toUpperCase(),ok=m[2].toUpperCase()===S.stampTok(code);history.replaceState(null,'',location.pathname+location.hash);
  if(!ok){setTimeout(()=>toast('QR을 다시 찍어 주세요'),400);return true}
  const b=S.booths(day).find(x=>x.code===code);
  setTimeout(()=>{if(!b||!b.c){toast(code+' 자리는 지금 준비 중이에요');return}
    if(me.stamps[key(day,code)]){openBooth(code);toast('이미 받은 스탬프예요')}else giveCandy(b)},350);return true})();
/* 첫 인사 시트는 자동으로 띄우지 않음(들어오자마자 입력 요구 안 함) */
addEventListener('offline',()=>toast('연결이 끊겼어요. 기록은 폰에 남고, 다시 연결되면 올라가요'));addEventListener('online',()=>toast('다시 연결됐어요'));
window.__expo={nav:{push:navPush,pop:navPop},fold,hello,openBooth,go,openQuiz,get me(){return me},renderAll,get day(){return day},setDay(d){day=d;renderAll()},toast,save,esc,introOf,shortSv,recommend:typeof recommend==='function'?recommend:null,closeSheet};
window.dispatchEvent(new Event('expo-ready'));
})();
