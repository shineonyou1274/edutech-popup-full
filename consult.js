/* 상담 코너 운영: 반고정 순환형 시간표 + 예약·현장 매칭 요청 (선생님 화면 + 운영실 탭)
 * 선생님: 업체를 골라 상담 예약 / 운영진에게 매칭 부탁 → 운영진이 부스·시간 확정 → 내 화면에 바로 알림
 * 개인정보: 닉네임·학교급·메모만. 연락처는 받지 않음.
 */
(function(){
const S=window.Store,B=window.EXPO_BASE,X=window.ExpoSync||{ok:false};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const E=()=>window.__expo||{};
const toast=t=>{if(E().toast)E().toast(t);else{const e=$('#toast');if(e){e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),1900)}}};
const TOPICS=['수업 도구','평가·채점','업무·생기부','콘텐츠 제작','코딩·기기','사회정서·독서','잘 모르겠어요'];
const ST={wait:'접수 · 운영진 확인 중',ok:'확정',no:'이번엔 어려워요',done:'상담 완료',cancel:'취소함'};
const hmNow=()=>S.kstNow().slice(11,16), today=()=>S.kstNow().slice(0,10);
const dayLbl=iso=>{const d=B.dates.find(x=>x.iso===iso);return d?d.label+' '+d.dowKo:iso};
const cname=c=>c?`${c.service} · ${c.company}`:'';
const blocksOf=C=>{const b=C.consultBlocks;return b.slice(0,-1).map((f,i)=>({i,from:f,to:b[i+1]}))};
const slotsFor=day=>{const out=[];const C=S.config(),st=C.consultBlocks[0]||'10:00',en=C.consultBlocks[C.consultBlocks.length-1]||'17:00';
  let [h,m]=st.split(':').map(Number);const now=day===today()?hmNow():'00:00';
  while(true){const t=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');if(t>=en)break;if(t>now)out.push(t);m+=30;if(m>=60){h++;m=0}}return out};

/* ---------- 스타일 ---------- */
const css=`
.kx{margin:0 14px 14px;background:#fff;border-radius:18px;border:1.5px solid var(--line,#e6e1d6);padding:14px;color:var(--ink,#2B3566);word-break:keep-all}
.kx h3{margin:0 0 2px;font-size:17px;font-weight:800;letter-spacing:-.4px}
.kx .sub{font-size:12.5px;color:#6b7190;margin-bottom:10px}
.kxt{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;margin:4px 0 10px}
.kxt th{font:700 10.5px var(--mono,monospace);color:#7c84a3;padding:2px 0}
.kxt th.now{color:var(--coral2,#d9635a)}
.kxt td{background:#fdf1ee;border-radius:8px;padding:5px 3px;font-size:11px;font-weight:800;text-align:center;line-height:1.15;letter-spacing:-.4px;overflow:hidden}
.kxt td.now{background:var(--coral,#E57B73);color:#fff}
.kxt td.e{background:#f4f2ec;color:#b0b4c4;font-weight:600}
.kxt td.k{background:none;font:700 11px var(--mono,monospace);color:var(--coral2,#d9635a);width:34px;padding:0}
.kxt td.m{background:#e7f5f4;color:#2b7d7c}
.kxb{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.kxbtn{display:block;width:100%;padding:12px 8px;border-radius:14px;font-weight:800;font-size:14px;line-height:1.2;text-align:center;border:0;cursor:pointer}
.kxbtn small{display:block;font-weight:600;font-size:11px;opacity:.85;margin-top:2px}
.kxbtn.c{background:var(--coral,#E57B73);color:#fff}.kxbtn.t{background:var(--teal,#3FA9A8);color:#fff}.kxbtn.o{background:#fff;border:1.5px solid #cfd5e6;color:var(--ink,#2B3566)}
.kxbtn:disabled{opacity:.45}
.kxm{margin-top:10px;display:grid;gap:7px}
.kxq{border-radius:14px;padding:10px 12px;background:#f7f5ef;border:1.5px solid #e6e1d6}
.kxq.ok{background:#fff4f2;border-color:var(--coral,#E57B73)}
.kxq .s{font:700 10.5px var(--mono,monospace);letter-spacing:.3px;color:#7c84a3}
.kxq.ok .s{color:var(--coral2,#d9635a)}
.kxq .w{font-weight:800;font-size:14.5px;margin:2px 0}
.kxq .big{font-weight:800;font-size:20px;color:var(--coral2,#d9635a);margin:2px 0}
.kxq .d{font-size:12px;color:#6b7190}
.kxq button{margin-top:6px;font-size:12px;font-weight:700;color:#7c84a3;text-decoration:underline;background:none;border:0;padding:0}
#kxOv{position:fixed;inset:0;z-index:70;background:rgba(27,33,66,.5);display:none;align-items:flex-end;justify-content:center}
#kxOv.on{display:flex}
#kxSh{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:var(--paper,#FFF8EE);border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));color:var(--ink,#2B3566);word-break:keep-all}
#kxSh h2{margin:0 0 4px;font-size:21px;font-weight:800;letter-spacing:-.5px}
#kxSh .p{font-size:13px;color:#6b7190;margin:0 0 12px}
#kxSh label{display:block;font-size:12px;font-weight:800;margin:12px 0 5px;color:#4b5380}
#kxSh select,#kxSh input,#kxSh textarea{width:100%;padding:11px 12px;border-radius:12px;border:1.5px solid #cfd5e6;background:#fff;font-size:15px;color:inherit;font-family:inherit}
.kxchips{display:flex;flex-wrap:wrap;gap:6px}
.kxchips button{padding:8px 12px;border-radius:999px;border:1.5px solid #cfd5e6;background:#fff;font-size:13px;font-weight:700;color:inherit}
.kxchips button.on{background:var(--ink,#2B3566);border-color:var(--ink,#2B3566);color:#fff}
.kxrow{display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:16px}
#kxBan{position:fixed;left:10px;right:10px;top:10px;z-index:90;background:var(--coral,#E57B73);color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 8px 24px rgba(27,33,66,.35);display:none;font-weight:800;word-break:keep-all}
#kxBan.on{display:block}.kxnone{font-size:13px;font-weight:700;color:#6b7190;background:#f7f5ef;border-radius:12px;padding:11px 12px;margin:2px 0 10px;line-height:1.45}body.adm #kxBan{display:none!important}.kxad .q .ctl select{max-width:100%}.kxad .q .ctl input[type=time]{width:128px!important}#kxBan small{display:block;font-weight:600;font-size:12px;opacity:.92;margin-top:2px}
.kxad .q{border:1.5px solid var(--line,#ddd);border-radius:12px;padding:10px;margin-bottom:8px;background:#fff}
.kxad .q.wait{border-color:var(--coral,#E57B73);background:#fff8f6}
.kxad .q .h{display:flex;justify-content:space-between;gap:8px;font-weight:800}
.kxad .q .ctl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
.kxad .q select,.kxad .q input{padding:7px 8px;border-radius:9px;border:1.5px solid var(--line,#ccc);font-size:13px}
.kxad .sch{width:100%;border-collapse:collapse}.kxad .sch th,.kxad .sch td{padding:4px;border-bottom:1px solid var(--line,#e5e5e5);font-size:12px;text-align:left}
.kxad .sch select{width:100%;padding:6px;border-radius:8px;font-size:12px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const ov=document.createElement('div');ov.id='kxOv';ov.innerHTML='<div id="kxSh"></div>';document.body.appendChild(ov);
ov.addEventListener('click',e=>{if(e.target===ov)closeForm()});
const ban=document.createElement('div');ban.id='kxBan';document.body.appendChild(ban);
ban.onclick=()=>{ban.classList.remove('on');E().go&&E().go('home');setTimeout(()=>{E().fold&&E().fold('consult',true);const h=$('#consultHome');h&&h.scrollIntoView({behavior:'smooth',block:'center'})},80)};

/* ---------- 내 요청(실시간) ---------- */
let mine=[],unsub=null,seen={};
try{seen=JSON.parse(localStorage.getItem('expo26_cxseen')||'{}')}catch(e){}
function listen(){if(unsub||!X.ok||!X.uid||!X.consults)return;
  unsub=X.consults.mine(list=>{const O={ok:0,wait:1,no:2,done:3,cancel:4};mine=list.sort((a,b)=>(O[a.status]-O[b.status])||b.t-a.t);
    mine.forEach(r=>{const k=r.id+':'+r.status+':'+(r.booth||'')+(r.at||'');
      if((r.status==='ok'||r.status==='no')&&seen[r.id]!==k){seen[r.id]=k;localStorage.setItem('expo26_cxseen',JSON.stringify(seen));notify(r)}});
    renderHome()})}
function notify(r){
  ban.innerHTML=r.status==='ok'?`상담이 확정됐어요 · ${esc(r.booth||'')} ${esc(r.at||'')}<small>${esc(r.gcompany?cname({service:r.gservice,company:r.gcompany}):cname({service:r.service,company:r.company}))}${r.msg?' · '+esc(r.msg):''} (눌러서 보기)</small>`
    :`상담 요청 안내<small>${esc(r.msg||'이번 시간엔 어려워요. 안내 부스에 들러 주세요.')}</small>`;
  ban.classList.add('on');try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(e){}
  try{const A=new (window.AudioContext||window.webkitAudioContext)(),o=A.createOscillator(),g=A.createGain();o.connect(g);g.connect(A.destination);o.frequency.value=880;g.gain.value=.06;o.start();o.stop(A.currentTime+.25)}catch(e){}}
window.addEventListener('expo-sync',listen);

/* ---------- 홈: 상담 코너 ---------- */
function schedTable(day){
  const C=S.config(),bl=blocksOf(C),bs=S.booths(day).filter(b=>b.type==='consult').sort((a,b)=>+a.code.slice(2)-+b.code.slice(2));
  const bi=day===today()?S.blockIdx(day,C):-1, sd=C.consultSched[day]||{};
  const rot=bs.filter(b=>b.mode!=='match'),mat=bs.filter(b=>b.mode==='match');
  const cell=(b,i)=>{const sc=sd[b.code]||[],id=sc.some(Boolean)?sc[i]:(C.assign[day]||{})[b.code],c=id?S.company(id):null;
    return `<td class="${c?'':'e'} ${i===bi&&c?'now':''}" ${c?`data-kx-co="${c.id}"`:''}>${c?esc(E().shortSv?E().shortSv(c):c.service):'준비 중'}</td>`};
  return `<table class="kxt"><thead><tr><th></th>${bl.map(x=>`<th class="${x.i===bi?'now':''}">${x.from}~</th>`).join('')}</tr></thead><tbody>
  ${rot.map(b=>`<tr><td class="k">${b.code}</td>${bl.map(x=>cell(b,x.i)).join('')}</tr>`).join('')}
  ${mat.length?`<tr><td class="k">${mat[0].code.slice(0,2)}${mat.map(b=>b.code.slice(2)).join('·')}</td><td class="m" colspan="${bl.length}">예약 상담석 · 원하는 업체를 불러 드려요</td></tr>`:''}
  </tbody></table>`}
function renderHome(){
  const H=$('#consultHome');if(!H)return;
  const old=$('#homeCons');if(old){const sec=old.closest('.sec');if(sec){sec.style.display='none';const h=sec.previousElementSibling;if(h&&/h2/.test(h.className))h.style.display='none'}}
  const day=E().day||B.dates[0].iso,C=S.config();
  const act=mine.filter(r=>r.day===day&&r.status!=='cancel');
  H.innerHTML=`<div class="kx"><h3>상담 코너 B-1~B-6</h3><div class="sub">시연을 놓친 서비스도 여기서 1:1로 · ${dayLbl(day)}</div>
  ${(()=>{const sd=C.consultSched[day]||{},as=C.assign[day]||{};const any=Object.keys(as).some(c=>c[0]==='B'&&((sd[c]||[]).some(Boolean)||as[c]));return any?schedTable(day):'<div class="kxnone">시간대별 상담 업체는 곧 공개돼요. 예약 상담은 지금도 요청할 수 있어요.</div>'})()}
  ${C.consultOn?`<div class="kxb"><button class="kxbtn c" id="kxGo1">업체 골라 예약<small>원하는 시간에 1:1</small></button><button class="kxbtn t" id="kxGo2">운영진에게 맡기기<small>고민만 말하면 연결</small></button></div>`:''}
  ${act.length?`<div class="kxm">${act.map(card).join('')}</div>`:''}</div>`;
  {const ts=document.querySelector('#tlCons .s');if(ts){const ok=act.find(r=>r.status==='ok'),w=act.filter(r=>r.status==='wait').length;ts.textContent=ok?`확정 ${ok.booth} · ${ok.at}`:(w?`요청 ${w}건 확인 중`:'상담 코너 B-1~B-6')}}
  const g1=$('#kxGo1'),g2=$('#kxGo2');if(g1)g1.onclick=()=>openForm('company');if(g2)g2.onclick=()=>openForm('docent');
  $$('#consultHome [data-kx-co]').forEach(td=>td.onclick=()=>openForm('company',+td.dataset.kxCo));
  $$('#consultHome [data-kx-cancel]').forEach(b=>b.onclick=()=>{if(confirm('이 상담 요청을 취소할까요?'))X.consults.cancel(b.dataset.kxCancel).then(()=>toast('취소했어요')).catch(()=>toast('연결을 확인해 주세요'))});
}
function card(r){const who=r.kind==='docent'?(r.gcompany?cname({service:r.gservice,company:r.gcompany}):'운영진 매칭 · '+(r.topics||[]).join(', ')):cname({service:r.service,company:r.company});
  return `<div class="kxq ${r.status}"><div class="s">${esc(ST[r.status]||r.status)}</div>
  ${r.status==='ok'?`<div class="big">${esc(r.booth||'')} · ${esc(r.at||'')}</div>`:''}<div class="w">${esc(who)}</div>
  <div class="d">${r.status==='ok'?'시간 맞춰 부스로 와 주세요':'희망 시간 '+esc(r.want||'')}${r.msg?' · '+esc(r.msg):''}</div>
  ${r.status==='wait'||r.status==='ok'?`<button data-kx-cancel="${r.id}">요청 취소</button>`:''}</div>`}

/* ---------- 요청 폼 ---------- */
let F=null;
function closeFormNow(){ov.classList.remove('on')}
function closeForm(){if(!ov.classList.contains('on'))return;if(!(E().nav&&E().nav.pop('consult')))closeFormNow()}
function openForm(kind,cid){
  const me=E().me||{},day=E().day||B.dates[0].iso;
  if(!X.ok||X.state!=='online'){toast('지금은 연결이 안 돼요. 안내 부스에서 신청해 주세요');return}
  F={kind,cid:cid||null,want:null,topics:[],day};
  const slots=slotsFor(day),comps=S.companies().slice().sort((a,b)=>a.service.localeCompare(b.service,'ko'));
  const demoToday=new Set(S.booths(day).filter(b=>b.type==='demo'&&b.cid).map(b=>b.cid));
  const opt=c=>`<option value="${c.id}" ${c.id===F.cid?'selected':''}>${esc(c.service)} · ${esc(c.company)}</option>`;
  $('#kxSh').innerHTML=`<h2>${kind==='company'?'업체 골라 상담 예약':'운영진에게 맡기기'}</h2>
  <p class="p">${kind==='company'?'운영진이 업체 담당자를 예약 상담석으로 불러 드려요.':'고민만 알려 주세요. 운영진이 맞는 업체와 자리를 연결해 드려요.'}</p>
  ${kind==='company'?`<label>상담할 서비스</label><select id="kxCo"><option value="">고르기</option>
    <optgroup label="${dayLbl(day)} 시연 부스가 없는 업체 (상담으로 만나요)">${comps.filter(c=>!demoToday.has(c.id)).map(opt).join('')}</optgroup>
    <optgroup label="${dayLbl(day)} 시연 부스도 있는 업체">${comps.filter(c=>demoToday.has(c.id)).map(opt).join('')}</optgroup></select>`
  :`<label>어떤 고민인가요? (여러 개 가능)</label><div class="kxchips" id="kxTp">${TOPICS.map(t=>`<button data-t="${t}">${t}</button>`).join('')}</div>`}
  <label>희망 시간 · ${dayLbl(day)}</label><div class="kxchips" id="kxWt">${(day===today()?['지금 바로']:[]).concat(slots).map(t=>`<button data-w="${t}">${t}</button>`).join('')||'<span class="p">오늘 상담 시간이 끝났어요</span>'}</div>
  <label>한 줄 메모 (선택)</label><input id="kxMemo" maxlength="60" placeholder="예: 중2 수학, 도입 비용이 궁금해요">
  <label>부를 이름 또는 닉네임</label><input id="kxName" maxlength="12" value="${esc(me.name||'')}" placeholder="현장에서 이 이름으로 찾아요">
  <p class="p" style="margin-top:8px">연락처는 받지 않아요. 확정되면 이 화면에 바로 알려 드려요.</p>
  <div class="kxrow"><button class="kxbtn o" id="kxNo">닫기</button><button class="kxbtn c" id="kxOk">요청 보내기</button></div>`;
  $$('#kxWt button').forEach(b=>b.onclick=()=>{F.want=b.dataset.w;$$('#kxWt button').forEach(x=>x.classList.toggle('on',x===b))});
  $$('#kxTp button').forEach(b=>b.onclick=()=>{const t=b.dataset.t,i=F.topics.indexOf(t);if(i>=0)F.topics.splice(i,1);else F.topics.push(t);b.classList.toggle('on',i<0)});
  $('#kxNo').onclick=closeForm;
  $('#kxOk').onclick=async()=>{
    const name=$('#kxName').value.trim(),memo=$('#kxMemo').value.trim();
    if(kind==='company'){F.cid=+$('#kxCo').value||null;if(!F.cid)return toast('상담할 서비스를 골라 주세요')}
    else if(!F.topics.length)return toast('고민을 하나 이상 골라 주세요');
    if(!F.want)return toast('희망 시간을 골라 주세요');
    if(!name)return toast('부를 이름을 적어 주세요');
    if(mine.filter(r=>r.day===day&&(r.status==='wait'||r.status==='ok')).length>=3)return toast('진행 중인 요청은 3개까지예요');
    const c=F.cid?S.company(F.cid):null;$('#kxOk').disabled=true;
    try{await X.consults.add({kind,day,cid:F.cid,company:c?c.company:'',service:c?c.service:'',want:F.want,topics:F.topics,memo,name,level:me.level||'',lid:me.uid||''});
      if(!me.name&&E().me){E().me.name=name;E().save&&E().save()}
      closeForm();toast('요청을 보냈어요. 확정되면 알려 드려요');E().closeSheet&&E().closeSheet();E().go&&E().go('home');
      setTimeout(()=>{E().fold&&E().fold('consult',true);const h=$('#consultHome');h&&h.scrollIntoView({behavior:'smooth',block:'center'})},300)}
    catch(e){$('#kxOk').disabled=false;toast('보내지 못했어요. 연결을 확인해 주세요')}};
  ov.classList.add('on');$('#kxSh').scrollTop=0;E().nav&&E().nav.push('consult',closeFormNow)}

/* ---------- 부스 카드 안 ---------- */
function mountBooth(b,slot){if(!slot||!b||!b.c)return;const C=S.config();if(!C.consultOn)return;
  const day=b.day,bl=blocksOf(C),sd=(C.consultSched[day]||{});
  let when='';if(b.type==='consult'&&b.sched){when=bl.filter(x=>b.sched[x.i]===b.c.id).map(x=>`${x.from}~${x.to}`).join(', ')}
  const other=Object.keys(sd).flatMap(code=>bl.filter(x=>(sd[code]||[])[x.i]===b.c.id).map(x=>`${code} ${x.from}~${x.to}`));
  slot.innerHTML=`<div class="box" style="border:2px solid var(--coral2,#d9635a);background:#fff6f4"><h4>1:1 상담</h4>
  ${b.type==='consult'&&when?`<div class="small" style="margin:0 0 8px">이 자리에는 <b>${esc(when)}</b>에 있어요.</div>`:(b.type==='demo'&&other.length?`<div class="small" style="margin:0 0 8px">상담 코너에도 있어요 · <b>${esc(other.join(', '))}</b></div>`:'')}
  <button class="btn c" id="kxBooth">이 업체와 상담 예약</button><div class="small">운영진이 시간과 자리를 확정해 알려 드려요. 연락처는 받지 않아요.</div></div>`;
  $('#kxBooth').onclick=()=>openForm('company',b.c.id)}

/* 한눈 지도의 예약 상담석(B, 매칭형)은 누르면 예약 폼으로 */
function patchGrid(){const day=E().day;if(!day)return;S.booths(day).filter(b=>b.type==='consult'&&b.mode==='match').forEach(b=>{
  $$(`#gridView [data-open="${b.code}"], #plan [data-open="${b.code}"]`).forEach(el=>{if(el.dataset.kx)return;el.dataset.kx='1';el.classList.remove('soon');
    const s=el.querySelector('.s,.n');if(s)s.textContent='예약 상담';
    el.addEventListener('click',e=>{e.stopImmediatePropagation();openForm('company')},true)})})}
const mo=new MutationObserver(()=>patchGrid());
function boot(){['#gridView','#plan'].forEach(q=>{const el=$(q);if(el)mo.observe(el,{childList:true})});renderHome();patchGrid();listen()}
window.addEventListener('expo-render',()=>setTimeout(()=>{renderHome();patchGrid()},0));
if(window.__expo)boot();else window.addEventListener('expo-ready',boot);

/* ---------- 운영실 탭 ---------- */
let aUnsub=null,aList=[],aDay=null,aDraft=null;
function adminTab(bodyFn){
  aDay=aDay||(B.dates.find(d=>d.iso===today())||B.dates[0]).iso;
  if(!aUnsub&&X.consults&&X.admin)aUnsub=X.consults.all(l=>{aList=l;if($('#kxAd')&&!$('#kxAd :focus'))draw()});
  bodyFn('<div id="kxAd" class="kxad"></div>');draw();
  function draw(){
    const ORD={wait:0,ok:1,no:2,done:3,cancel:4};
    const C=S.config(),bl=blocksOf(C),comps=S.companies(),L=aList.filter(r=>r.day===aDay).sort((a,b)=>(ORD[a.status]-ORD[b.status])||a.t-b.t);
    const cnt=s=>L.filter(r=>r.status===s).length;if(!aDraft)aDraft={mode:Object.assign({},C.consultMode),sched:JSON.parse(JSON.stringify(C.consultSched)),blocks:C.consultBlocks.join(', ')};
    const codes=['B-1','B-2','B-3','B-4','B-5','B-6'],matchB=codes.filter(c=>(C.consultMode[c]||'rotate')==='match');
    const copt=sel=>`<option value="">— 비움 —</option>`+comps.map(c=>`<option value="${c.id}" ${c.id===sel?'selected':''}>${esc(c.service)} · ${esc(c.company)}</option>`).join('');
    const busy={};L.filter(r=>r.status==='ok').forEach(r=>{(busy[r.booth]=busy[r.booth]||[]).push(r)});
    const ds=`<span class="daysel">${B.dates.map(d=>`<button class="${d.iso===aDay?'on':''}" data-d="${d.iso}">${d.label}</button>`).join('')}</span>`;
    $('#kxAd').innerHTML=`<div class="panel"><div class="ph"><span>상담 요청 · 예약·현장 매칭 (실시간)</span>${ds}</div><div class="pb">
    <div class="kpi">${[[cnt('wait'),'대기'],[cnt('ok'),'확정'],[cnt('done'),'완료'],[cnt('no')+cnt('cancel'),'불가·취소']].map(([n,l])=>`<div class="kp"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
    ${matchB.length?`<div class="small" style="margin:8px 0">예약 상담석 확정 현황: ${matchB.map(b=>`<b>${b}</b> ${(busy[b]||[]).sort((x,y)=>(x.at||'').localeCompare(y.at||'')).map(r=>esc(r.at)+' '+esc(r.gservice||r.service||'')).join(' / ')||'비어 있음'}`).join(' · ')}</div>`:''}
    ${L.map(r=>`<div class="q ${r.status}" data-id="${r.id}"><div class="h"><span>${esc(r.name)} <span class="small">${esc(r.level||'')} · ${new Date(r.t).toTimeString().slice(0,5)} 접수</span></span><span class="small">${esc(ST[r.status]||r.status)}${r.called?' · 기업 호출함':''}</span></div>
      <div>${r.kind==='docent'?`<b>운영진 매칭</b> · ${esc((r.topics||[]).join(', '))}`:`<b>${esc(r.service)}</b> · ${esc(r.company)}`} <span class="small">희망 ${esc(r.want||'')}</span></div>
      ${r.memo?`<div class="small">메모: ${esc(r.memo)}</div>`:''}${r.status==='ok'?`<div class="small"><b>${esc(r.booth)} · ${esc(r.at)}</b>${r.gservice?' · '+esc(r.gservice):''}${r.msg?' · '+esc(r.msg):''}</div>`:''}
      ${r.status==='wait'||r.status==='ok'?`<div class="ctl">
        ${r.kind==='docent'?`<select data-f="g">${copt(r.gcid)}</select>`:''}
        <select data-f="booth">${codes.map(c=>`<option ${c===(r.booth||matchB[0])?'selected':''}>${c}</option>`).join('')}</select>
        <input data-f="at" type="time" value="${esc(r.at||(/^\d/.test(r.want||'')?r.want:hmNow()))}" style="width:104px">
        <input data-f="msg" placeholder="안내 한 줄(선택)" value="${esc(r.msg||'')}" style="flex:1;min-width:120px">
        <label class="small"><input type="checkbox" data-f="called" ${r.called?'checked':''}> 기업 호출함</label>
        <button class="abtn c" data-a="ok">${r.status==='ok'?'변경 알림':'확정 알림'}</button><button class="abtn o" data-a="no">어려워요</button>${r.status==='ok'?'<button class="abtn t" data-a="done">완료</button>':''}</div>`:`<div class="ctl"><button class="abtn o" data-a="del">지우기</button></div>`}</div>`).join('')||'<div class="small">아직 요청이 없어요.</div>'}
    <div class="arow" style="margin-top:10px"><button class="abtn t" id="kxCsv">상담 요청 CSV(엑셀)</button><span class="small">확정을 누르면 선생님 화면에 부스·시간이 바로 떠요(소리·진동). 문자·푸시는 보내지 않아요.</span></div></div></div>
    <div class="panel"><div class="ph"><span>상담 코너 시간표 · ${dayLbl(aDay)}</span></div><div class="pb">
    <div class="fld"><label>시간 블록 경계(쉼표로)</label><input id="kxBl" value="${esc(aDraft.blocks)}"></div>
    <table class="sch"><thead><tr><th>부스</th><th>운영 방식</th>${bl.map(x=>`<th>${x.from}~${x.to}</th>`).join('')}</tr></thead><tbody>
    ${codes.map(c=>{const m=aDraft.mode[c]||'rotate',sc=((aDraft.sched[aDay]||{})[c])||[];return `<tr><td><b>${c}</b></td><td><select data-m="${c}"><option value="rotate" ${m==='rotate'?'selected':''}>순환 입주</option><option value="match" ${m==='match'?'selected':''}>예약·매칭석</option></select></td>
      ${bl.map(x=>m==='match'?'<td class="small">요청 시 호출</td>':`<td><select data-s="${c}" data-i="${x.i}">${copt(sc[x.i])}</select></td>`).join('')}</tr>`}).join('')}</tbody></table>
    <div class="arow" style="margin-top:10px"><button class="abtn c" id="kxSave">시간표 저장</button><button class="abtn o" id="kxCopy">다른 날로 복사</button><label class="small"><input type="checkbox" id="kxOn" ${C.consultOn?'checked':''}> 상담 예약·매칭 요청 받기</label></div>
    <div class="fld"><label>외부 추천 챗봇 주소(있으면 앱에 연결)</label><input id="kxChat" value="${esc(C.chatUrl||'')}" placeholder="https://..."></div></div></div>`;
    $$('#kxAd .daysel button').forEach(b=>b.onclick=()=>{aDay=b.dataset.d;draw()});
    $$('#kxAd .q').forEach(q=>{const id=q.dataset.id,r=aList.find(x=>x.id===id),v=f=>{const e=q.querySelector(`[data-f="${f}"]`);return e?(e.type==='checkbox'?e.checked:e.value):undefined};
      q.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;try{
        if(a==='del'){if(confirm('이 기록을 지울까요?'))await X.consults.remove(id);return}
        if(a==='done'){await X.consults.update(id,{status:'done'});return}
        const p={msg:(v('msg')||'').trim(),called:!!v('called')};
        if(a==='no'){p.status='no';if(!p.msg)p.msg='이번 시간엔 어려워요. 안내 부스에 들러 주세요.'}
        else{p.status='ok';p.booth=v('booth');p.at=v('at');if(!p.at)return toast('시간을 넣어 주세요');
          if(r.kind==='docent'){const g=+v('g');if(!g)return toast('연결할 업체를 골라 주세요');const c=S.company(g);p.gcid=g;p.gcompany=c.company;p.gservice=c.service}
          const clash=aList.find(x=>x.id!==id&&x.day===r.day&&x.status==='ok'&&x.booth===p.booth&&x.at===p.at);if(clash&&!confirm(`${p.booth} ${p.at}에 이미 ${clash.name} 선생님 상담이 있어요. 그래도 확정할까요?`))return}
        document.activeElement&&document.activeElement.blur();await X.consults.update(id,p);toast(a==='no'?'안내를 보냈어요':'확정 알림을 보냈어요')}catch(e){toast('저장 실패: 연결을 확인해 주세요')}})});
    $$('#kxAd [data-m]').forEach(s=>s.onchange=()=>{aDraft.mode[s.dataset.m]=s.value;aDraft.blocks=$('#kxBl').value;s.blur();draw()});
    $$('#kxAd [data-s]').forEach(s=>s.onchange=()=>{const d=aDraft.sched[aDay]=aDraft.sched[aDay]||{},a=d[s.dataset.s]=d[s.dataset.s]||[];a[+s.dataset.i]=s.value?+s.value:null;for(let i=0;i<a.length;i++)if(a[i]===undefined)a[i]=null});
    $('#kxSave').onclick=()=>{const bls=$('#kxBl').value.split(',').map(x=>x.trim()).filter(x=>/^\d{1,2}:\d{2}$/.test(x)).map(x=>x.padStart(5,'0'));
      if(bls.length<2)return toast('시간 블록은 10:00, 12:00 처럼 두 개 이상');
      S.saveConfig({consultBlocks:bls,consultMode:aDraft.mode,consultSched:aDraft.sched,consultOn:$('#kxOn').checked,chatUrl:$('#kxChat').value.trim()});aDraft=null;toast('저장 · 앱에 바로 반영');draw()};
    $('#kxCopy').onclick=()=>{const o=B.dates.find(d=>d.iso!==aDay).iso;if(confirm(`${dayLbl(aDay)} 시간표를 ${dayLbl(o)}에 덮어쓸까요?`)){aDraft.sched[o]=JSON.parse(JSON.stringify(aDraft.sched[aDay]||{}));toast('복사함 (저장 눌러야 반영)')}};
    $('#kxCsv').onclick=()=>{const rows=aList.slice().sort((a,b)=>a.t-b.t).map(r=>[dayLbl(r.day),new Date(r.t).toTimeString().slice(0,5),r.name,r.level,r.kind==='docent'?'운영진 매칭':'업체 지정',r.service||r.gservice||'',r.company||r.gcompany||'',(r.topics||[]).join('/'),r.want,r.memo,ST[r.status]||r.status,r.booth||'',r.at||'',r.msg||'']);
      const head=['날짜','접수','이름','학교급','유형','서비스','업체','고민','희망시간','메모','상태','부스','확정시간','안내'];
      const body=[head,...rows].map(r=>r.map(x=>`"${String(x??'').replace(/"/g,'""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+body],{type:'text/csv'}));a.download='상담요청.csv';a.click()};
  }
}
window.ExpoConsult={mine:()=>mine,mountBooth,openForm,adminTab,renderHome,resetAdmin(){if(aUnsub){aUnsub();aUnsub=null}aList=[];aDraft=null}};
})();
