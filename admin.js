/* 운영실: 같은 index.html 안의 숨은 화면 (#admin 또는 로고 5번 탭 → 비밀번호) */
(function(){
const B=window.EXPO_BASE,S=window.Store;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=$('#adminRoot');
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1700)};
const dayLbl=iso=>{const d=B.dates.find(x=>x.iso===iso);return d?d.label+' '+d.dowKo:''};
const mask=t=>t?(t.includes('@')?t.replace(/^(.).*(@.*)$/,'$1***$2'):t.replace(/\D/g,'').replace(/^(\d{3})\d+(\d{4})$/,'$1-****-$2')):'—';
let tab='stats',stDay=B.dates[0].iso,asDay=B.dates[0].iso,draft=null,pz=null,rvQ=null,svQ=null,repCid=null,withContact=false;

/* ---- 진입 ---- */
let taps=0,tt=0;
$('#logo').addEventListener('click',()=>{const n=Date.now();taps=n-tt<1500?taps+1:1;tt=n;if(taps>=5){taps=0;openAdmin()}});
function checkHash(){if(location.hash==='#admin')openAdmin()}
window.addEventListener('hashchange',()=>{if(location.hash==='#admin')openAdmin();else if(root.classList.contains('on'))closeAdmin()});
const SY=()=>window.ExpoSync||{ok:false};
(function(){const st=document.createElement('style');st.textContent=`.qrgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.qrc{border:1.5px solid #cfd5e6;border-radius:14px;padding:10px;text-align:center;background:#fff;color:#2B3566;break-inside:avoid}.qrc svg{width:100%;height:auto;display:block}.qrc .qk{font:800 26px var(--mono,monospace)}.qrc .qt{font-weight:800;font-size:13px}.qrc .qn{font:700 12px var(--mono,monospace);color:#7c84a3}.kxad .sch td:nth-child(2){min-width:118px}@media print{body.qrprint>*:not(#adminRoot){display:none!important}body.qrprint .adtop,body.qrprint .adtabs,body.qrprint .ph,body.qrprint .fld,body.qrprint .arow{display:none!important}body.qrprint #adminRoot,body.qrprint .ad{position:static!important;overflow:visible!important;height:auto!important;background:#fff!important}body.qrprint .qrgrid{grid-template-columns:repeat(3,1fr)}}`;document.head.appendChild(st)})();
function openAdmin(){root.classList.add('on');document.body.style.overflow='hidden';document.body.classList.add('adm');
  if(SY().admin)return renderRoom();
  if(SY().ok&&SY().adminResume){root.innerHTML='<div class="ad"><div class="gate panel"><div class="pb">확인 중…</div></div></div>';SY().adminResume().then(ok=>ok?renderRoom():renderGate()).catch(renderGate)}else renderGate()}
function closeAdmin(){root.classList.remove('on');document.body.style.overflow='';document.body.classList.remove('adm');if(location.hash==='#admin')history.replaceState(null,'',location.pathname+location.search);window.__expo&&window.__expo.renderAll()}
function renderGate(){
  const off=!SY().ok;
  root.innerHTML=`<div class="ad"><div class="gate panel"><div class="ph"><span>STAFF ONLY · 운영실</span><button class="abtn o" id="gX">닫기</button></div><div class="pb">
  <div style="font:400 22px var(--pop)">운영실 열쇠</div>
  <div class="fld"><label>비밀번호</label><input id="pw" type="password" autocomplete="current-password"></div>
  <button class="abtn c" id="pwGo" style="margin-top:10px;width:100%;padding:11px">들어가기</button>
  <p class="small">${off?'서버에 연결되지 않았어요. 인터넷을 확인하고 새로고침해 주세요.':'운영진만 들어올 수 있어요.'}</p></div></div></div>`;
  $('#gX').onclick=closeAdmin;
  $('#pwGo').onclick=async()=>{if(off)return toast('서버 연결이 필요해요');const b=$('#pwGo');b.disabled=true;b.textContent='확인 중…';
    try{await SY().adminLogin($('#pw').value);draft=pz=rvQ=svQ=null;renderRoom()}catch(e){b.disabled=false;b.textContent='들어가기';toast(/network/.test(e&&e.code||'')?'연결을 확인해 주세요':'비밀번호가 달라요')}};
  $('#pw').onkeydown=e=>{if(e.key==='Enter')$('#pwGo').click()};setTimeout(()=>$('#pw').focus(),50);
}
const TABS=[['stats','통계'],['consult','상담 코너'],['reviews','체험 후기'],['survey','설문'],['leads','연락 희망'],['report','업체 리포트'],['assign','부스 배정'],['event','이벤트 설정'],['draw','추첨'],['qr','QR 인쇄'],['test','테스트']];
function renderRoom(){
  root.innerHTML=`<div class="ad"><div class="adtop"><div><div class="lbl" style="color:#cdd3ee">EDUTECH POP-UP STORE · STAFF</div><h1>운영실</h1></div>
  <div class="arow"><button class="abtn t" id="adRe">새로고침</button><button class="abtn o" id="adOut">잠그기</button><button class="abtn o" id="adX">앱으로</button></div></div>
  <div class="adtabs">${TABS.map(([k,l])=>`<button data-t="${k}" class="${k===tab?'on':''}">${l}</button>`).join('')}</div><div id="adBody"></div></div>`;
  $('#adX').onclick=closeAdmin;$('#adOut').onclick=async()=>{window.ExpoConsult&&ExpoConsult.resetAdmin();await SY().adminLogout();renderGate()};
  $('#adRe').onclick=async()=>{const b=$('#adRe');b.textContent='불러오는 중…';try{await SY().adminLoad();toast('최신 기록을 불러왔어요')}catch(e){toast('불러오지 못했어요')}renderRoom()};
  $$('.adtabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;renderRoom()});
  ({stats,consult:()=>window.ExpoConsult?ExpoConsult.adminTab(body):body('<div class="panel"><div class="pb">상담 모듈을 불러오지 못했어요</div></div>'),reviews,survey,leads,report,assign,event,draw,qr,test})[tab]();
}
function daySel(cur,fn){const h=`<span class="daysel">${B.dates.map(d=>`<button class="${d.iso===cur?'on':''}" data-d="${d.iso}">${d.label}</button>`).join('')}</span>`;setTimeout(()=>$$('.daysel button').forEach(b=>b.onclick=()=>fn(b.dataset.d)));return h}
function csv(name,head,rows){const body=[head,...rows].map(r=>r.map(x=>`"${String(x??'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+body],{type:'text/csv'}));a.download=name;a.click()}
const body=h=>$('#adBody').innerHTML=h;

/* ---- 통계 ---- */
function statRows(day){
  const log=S.log(),bs=S.booths(day);
  const uniq=t=>{const m={};log.filter(e=>e.type===t&&e.day===day).forEach(e=>{(m[e.code]=m[e.code]||new Set()).add(e.uid)});return m};
  const v=uniq('visit'),cs={};log.filter(e=>e.day===day&&/consult/.test(e.type)).forEach(e=>cs[e.code+'|'+e.uid]=e.type==='consult');
  const cons={};Object.entries(cs).forEach(([k,on])=>{if(on){const c=k.split('|')[0];cons[c]=(cons[c]||0)+1}});
  const rv={};log.filter(e=>e.day===day&&/^review/.test(e.type)).forEach(e=>{(rv[e.code]=rv[e.code]||{})[e.uid]=e});
  const leads=S.leads();
  return bs.map(b=>{const r=Object.values(rv[b.code]||{});return {day,code:b.code,type:b.type,c:b.c,visit:v[b.code]?v[b.code].size:0,review:r.length,reviews:r,consult:cons[b.code]||0,leads:b.c?leads.filter(l=>l.cid===b.c.id&&l.day===day).length:0}});
}
function stats(){
  const rows=statRows(stDay),log=S.log();
  const people=new Set(log.filter(e=>e.day===stDay).map(e=>e.uid)).size;
  const sum=k=>rows.reduce((a,r)=>a+r[k],0);
  const spins=log.filter(e=>e.type==='spin'),spD=spins.filter(e=>e.day===stDay),spS=spD.filter(e=>e.kind==='special'),spN=spD.filter(e=>e.kind!=='special');
  const cons=S.config().consolName,isWin=e=>e.prize&&e.prize!==cons&&e.prize!=='한 번 더!';
  const svN=new Set(log.filter(e=>e.type==='survey'&&e.day===stDay).map(e=>e.uid)).size,rfN=S.raffle().filter(r=>r.day===stDay).length,winN=spD.filter(isWin).length;
  const ppl=(SY().adminData&&SY().adminData.people)||[];
  body(`<div class="panel"><div class="ph"><span>부스별 현황 · 순위 아님(부스 번호순)</span>${daySel(stDay,d=>{stDay=d;renderRoom()})}</div><div class="pb">
  <div class="kpi">${[[people,'참여 선생님'],[sum('visit'),'체험 스탬프(부스 방문)'],[sum('review'),'체험 후기'],[spN.length,'경품 뽑기(일반)']].map(([n,l])=>`<div class="kp"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
  <div class="kpi" style="margin-top:8px">${[[svN,'설문 제출'],[spS.length,'스페셜 뽑기'],[rfN,'추첨 응모'],[winN,'경품 당첨(일반+스페셜)']].map(([n,l])=>`<div class="kp"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
  <div class="small" style="margin:6px 0 10px">설문 제출 ${svN} → 스페셜 뽑기 ${spS.length} → 추첨 응모 ${rfN} (${dayLbl(stDay)} 기준). 뽑기권 기준: 스탬프 ${S.config().stampsPerSpin}개 = 1장.</div>
  <div class="tbl"><table><thead><tr><th>부스</th><th>업체 · 서비스</th><th>스탬프(방문)</th><th>체험 후기</th><th>상담 희망</th><th>연락 희망</th></tr></thead><tbody>
  ${rows.sort((a,b)=>(a.type>b.type)-(a.type<b.type)||+a.code.slice(2)-+b.code.slice(2)).map(r=>`<tr><td style="font:700 12px var(--mono);white-space:nowrap">${r.code}</td><td>${r.c?`<b>${esc(r.c.company)}</b><br><span class="small">${esc(r.c.service)}</span>`:'<span class="small">배정 전</span>'}</td><td class="n">${r.visit}</td><td class="n">${r.review}</td><td class="n">${r.type==='consult'?r.consult:'-'}</td><td class="n">${r.leads}</td></tr>`).join('')}
  </tbody></table></div>
  <div class="arow" style="margin-top:10px"><button class="abtn t" id="csvStat">현황 CSV(엑셀)</button><button class="abtn o" id="csvSpin">뽑기 기록 CSV</button><button class="abtn o" id="csvPpl">참여 현황 CSV</button><span class="small">별점 평균·순위는 앱에 공개하지 않아요(운영실·업체 보고용).</span></div></div></div>`);
  { const miss=log.filter(e=>e.type==='chatmiss'&&e.q).slice(-60).reverse();
    if(miss.length)$('#adBody').insertAdjacentHTML('beforeend',`<div class="panel"><div class="ph"><span>채팅 추천이 답을 못 찾은 질문 · 최근 ${miss.length}개</span></div><div class="pb"><div class="small" style="margin:0">자주 나오는 말은 추천 사전에 넣거나 안내 부스에서 미리 준비해요.</div>${miss.map(e=>`<div style="padding:6px 0;border-bottom:1px solid var(--line)">${esc(e.q)} <span class="small">${new Date(e.t).toTimeString().slice(0,5)}</span></div>`).join('')}</div></div>`)}
  $('#csvSpin').onclick=()=>csv('경품뽑기_기록.csv',['날짜','시각','구분','결과','당첨 여부','참여자 번호'],spins.map(e=>[dayLbl(e.day),new Date(e.t).toTimeString().slice(0,5),e.kind==='special'?'스페셜':'일반',e.prize,isWin(e)?'당첨':(e.prize==='한 번 더!'?'한 번 더':'꽝'),e.uid]));
  $('#csvPpl').onclick=()=>csv('참여현황.csv',['참여자 번호','닉네임','학교급','체험 스탬프(부스)','체험 후기','뽑기(일반)','뽑기(스페셜)','설문 제출','추첨 응모 번호'],ppl.map(p=>{const sp=p.spins||[];return [p.uid,p.name||'',p.level||'',p.stamps||0,p.reviews||0,sp.filter(z=>!z.special).length,sp.filter(z=>z.special).length,p.surveyDone?'O':'',p.raffleNo||'']}));
  $('#csvStat').onclick=()=>csv('부스현황.csv',['날짜','부스','업체명','서비스명','체험 스탬프(방문)','체험 후기','상담 희망','연락 희망'],B.dates.flatMap(d=>statRows(d.iso).map(r=>[d.label,r.code,r.c?r.c.company:'',r.c?r.c.service:'',r.visit,r.review,r.consult,r.leads])));
}

/* ---- 체험 후기 ---- */
function reviewList(){const log=S.log(),last={};log.filter(e=>/^review/.test(e.type)).forEach(e=>last[e.day+'|'+e.code+'|'+e.uid]=e);return Object.values(last)}
function fmtA(a,Q){return Q.map(q=>{const v=a&&a[q.id];return Array.isArray(v)?v.join(' / '):(v??'')})}
function reviews(){
  const C=S.config(),Q=C.reviewQs,list=reviewList(),comps=S.companies();
  rvQ=rvQ||JSON.parse(JSON.stringify(Q));
  body(`<div class="panel"><div class="ph"><span>체험 후기 · 결과보고용</span><span>${list.length}건</span></div><div class="pb">
  <div class="arow"><button class="abtn t" id="rvAll">전체 CSV</button><select id="rvCo" style="padding:8px;border-radius:10px;border:1.5px solid var(--line)"><option value="">업체 선택</option>${comps.map(c=>`<option value="${c.id}">${esc(c.company)} · ${esc(c.service)}</option>`).join('')}</select><button class="abtn o" id="rvOne">업체별 CSV</button><button class="abtn o" id="rvEach">업체별 CSV 모두</button></div>
  <div class="sub">문항별 분포</div><div id="rvDist"></div>
  <div class="sub">후기 문항 편집 <span class="small">(예시 문항 · 추가/수정/삭제)</span></div>
  <label class="check"><input type="checkbox" id="rvOn" ${C.reviewOn?'checked':''}> 체험 후기 기능 켜기</label>
  <label class="check" style="margin-top:6px"><input type="checkbox" id="rvBonus" ${C.reviewBonus?'checked':''}> 후기 남기면 보너스 스탬프 +1</label>
  <div id="rvEd"></div><div class="arow" style="margin-top:8px"><button class="abtn o" id="rvAdd">+ 문항</button><button class="abtn c" id="rvSave">저장</button><button class="abtn o" id="rvReset">예시로 되돌리기</button></div></div></div>`);
  $('#rvDist').innerHTML=dist(Q,list.map(x=>x.a||{}));
  qEditor('#rvEd',rvQ,['stars','chips','choice','text'],{stars:'별점',chips:'여러 개 고르기',choice:'하나 고르기',text:'한 줄'});
  $('#rvAdd').onclick=()=>{rvQ.push({id:'r'+Date.now().toString(36),type:'chips',title:'새 문항',options:['보기1','보기2']});reviews()};
  $('#rvSave').onclick=()=>{S.saveConfig({reviewQs:rvQ,reviewOn:$('#rvOn').checked,reviewBonus:$('#rvBonus').checked});toast('저장했어요')};
  $('#rvReset').onclick=()=>{rvQ=JSON.parse(JSON.stringify(window.EXPO_REVIEW_DEFAULT));reviews()};
  const head=['날짜','부스','업체명','서비스명','학교급',...Q.map(q=>q.title)];
  const lv=uid=>{const j=S.log().find(e=>e.type==='join'&&e.uid===uid);return j?j.level:''};
  const row=r=>{const c=S.company(r.cid)||{};return [dayLbl(r.day),r.code,c.company,c.service,lv(r.uid),...fmtA(r.a,Q)]};
  $('#rvAll').onclick=()=>csv('체험후기_전체.csv',head,list.map(row));
  $('#rvOne').onclick=()=>{const id=+$('#rvCo').value;if(!id)return toast('업체를 골라 주세요');const c=S.company(id);csv(`체험후기_${c.company}.csv`,head,list.filter(r=>r.cid===id).map(row))};
  $('#rvEach').onclick=()=>{const ids=[...new Set(list.map(r=>r.cid))];ids.forEach((id,i)=>setTimeout(()=>{const c=S.company(id);csv(`체험후기_${c.company}.csv`,head,list.filter(r=>r.cid===id).map(row))},i*300));toast(ids.length+'개 업체 파일')};
}
function dist(Q,answers){
  return Q.map(q=>{
    if(q.type==='text'){const t=answers.map(a=>a[q.id]).filter(Boolean);return `<div class="small"><b>${esc(q.title)}</b> · ${t.length}건 ${t.slice(-3).map(x=>`<br>· ${esc(x)}`).join('')}</div>`}
    const opts=q.type==='stars'||q.type==='scale5'?[1,2,3,4,5]:q.options;const cnt={};
    answers.forEach(a=>{const v=a[q.id];(Array.isArray(v)?v:v!=null&&v!==''?[v]:[]).forEach(x=>cnt[x]=(cnt[x]||0)+1)});
    const mx=Math.max(1,...Object.values(cnt));
    return `<div style="margin-top:10px"><b style="font-size:13px">${esc(q.title)}</b><div class="dist">${opts.map(o=>`<span>${esc(q.type==='stars'?'★'.repeat(o):o)}</span><span><i class="bar" style="width:${(cnt[o]||0)/mx*100}%"></i></span><b class="n">${cnt[o]||0}</b>`).join('')}</div></div>`}).join('');
}
function qEditor(sel,arr,types,names){
  $(sel).innerHTML=arr.map((q,i)=>`<div class="qed"><div class="arow"><b style="font:700 12px var(--mono)">${i+1}</b>
    <select data-i="${i}" data-k="type">${types.map(t=>`<option value="${t}" ${q.type===t?'selected':''}>${names[t]}</option>`).join('')}</select>
    <input data-i="${i}" data-k="title" value="${esc(q.title)}">
    ${'required' in q||sel==='#svEd'?`<label class="small" style="margin:0"><input type="checkbox" data-i="${i}" data-k="required" ${q.required?'checked':''}> 필수</label>`:''}
    <button class="abtn o" data-up="${i}">↑</button><button class="abtn o" data-del="${i}">삭제</button></div>
    ${['chips','choice'].includes(q.type)?`<div class="arow" style="margin-top:6px"><input data-i="${i}" data-k="options" value="${esc((q.options||[]).join(', '))}" placeholder="보기를 쉼표로 구분"></div>`:''}</div>`).join('');
  $$(sel+' [data-k]').forEach(x=>x.onchange=()=>{const q=arr[x.dataset.i],k=x.dataset.k;
    if(k==='options')q.options=x.value.split(',').map(s=>s.trim()).filter(Boolean);else if(k==='required')q.required=x.checked;else q[k]=x.value;
    if(k==='type'){if(['chips','choice'].includes(q.type)&&!q.options)q.options=['보기1','보기2'];renderRoom()}});
  $$(sel+' [data-del]').forEach(x=>x.onclick=()=>{arr.splice(+x.dataset.del,1);renderRoom()});
  $$(sel+' [data-up]').forEach(x=>x.onclick=()=>{const i=+x.dataset.up;if(i>0){[arr[i-1],arr[i]]=[arr[i],arr[i-1]];renderRoom()}});
}

/* ---- 설문 ---- */
function survey(){
  const C=S.config(),res=S.surveys(),done=new Set(S.log().filter(e=>e.type==='survey').map(e=>e.uid)).size;
  svQ=svQ||JSON.parse(JSON.stringify(C.surveyQs));
  body(`<div class="panel"><div class="ph"><span>설문 · 스페셜 뽑기 + 추첨 응모</span><span>제출 ${done}명</span></div><div class="pb">
  <div class="fld"><label>설문 방식</label><select id="svMode"><option value="external" ${C.surveyMode==='external'?'selected':''}>외부 링크 (기본)</option><option value="inapp" ${C.surveyMode==='inapp'?'selected':''}>앱 내 설문 (예비)</option></select></div>
  <div class="fld"><label>외부 설문 URL (다른 담당자가 만든 설문)</label><input id="svUrl" placeholder="https://forms.gle/..." value="${esc(C.surveyUrl)}"></div>
  <p class="small">외부 링크: 설문 열기 → 돌아와 '제출했어요' → 추첨 응모. 응답 결과는 그 설문 도구에서 내려받아요.</p>
  <button class="abtn c" id="svSave" style="margin-top:8px">저장</button>
  <div class="sub">앱 내 예비 설문 문항</div><div id="svEd"></div>
  <div class="arow" style="margin-top:8px"><button class="abtn o" id="svAdd">+ 문항</button><button class="abtn c" id="svSave2">문항 저장</button></div>
  <div class="sub">앱 내 설문 결과 (${res.length}건)</div><div id="svDist"></div>
  <div class="arow" style="margin-top:8px"><button class="abtn t" id="svCsv">응답 CSV</button></div></div></div>`);
  qEditor('#svEd',svQ,['scale5','choice','text'],{scale5:'5점 척도',choice:'객관식',text:'주관식'});
  $('#svDist').innerHTML=dist(svQ,res.map(r=>r.a));
  $('#svAdd').onclick=()=>{svQ.push({id:'q'+Date.now().toString(36),type:'choice',title:'새 문항',options:['보기1','보기2'],required:false});survey()};
  $('#svSave').onclick=()=>{const u=$('#svUrl').value.trim();if(u&&!/^https?:\/\//.test(u))return toast('https://로 시작해야 해요');S.saveConfig({surveyMode:$('#svMode').value,surveyUrl:u});toast('저장했어요')};
  $('#svSave2').onclick=()=>{S.saveConfig({surveyQs:svQ});toast('문항 저장')};
  $('#svCsv').onclick=()=>csv('앱내설문_응답.csv',['날짜','학교급',...svQ.map(q=>q.title)],res.map(r=>[dayLbl(r.day),r.level,...fmtA(r.a,svQ)]));
}

/* ---- 연락 희망 (업체 제공용, 추첨과 분리) ---- */
function leads(){
  const L=S.leads(),C=S.config(),byC={};L.forEach(l=>(byC[l.cid]=byC[l.cid]||[]).push(l));
  body(`<div class="panel"><div class="ph"><span>업체 자료·연락 희망 · 동의한 분만</span><span>${L.length}건</span></div><div class="pb">
  <p class="small" style="margin-top:0">추첨 응모 연락처와 따로 저장돼요. 업체에는 해당 업체 명단만 주세요.</p>
  <div class="tbl"><table><thead><tr><th>업체 · 서비스</th><th>건수</th><th></th></tr></thead><tbody>${Object.entries(byC).map(([id,l])=>`<tr><td><b>${esc(l[0].company)}</b><br><span class="small">${esc(l[0].service)}</span></td><td class="n">${l.length}</td><td><button class="abtn o" data-cid="${id}">명단 CSV</button></td></tr>`).join('')||'<tr><td colspan="3" class="small">아직 없어요</td></tr>'}</tbody></table></div>
  <div class="sub">동의 문구 ({업체} 자리에 업체명)</div><div class="fld"><textarea id="consent" rows="6">${esc(C.consentText)}</textarea></div>
  <label class="check" style="margin-top:8px"><input type="checkbox" id="leadOn" ${C.leadOn?'checked':''}> 부스 카드에 '자료·연락 받기' 보이기</label>
  <button class="abtn c" id="cSave" style="margin-top:8px">저장</button></div></div>`);
  $$('[data-cid]').forEach(b=>b.onclick=()=>{const l=byC[b.dataset.cid];csv(`연락희망_${l[0].company}.csv`,['업체명','서비스명','이름','연락처','학교급','날짜','동의 시각'],l.map(x=>[x.company,x.service,x.name,x.contact,x.level,dayLbl(x.day),new Date(x.t).toLocaleString('ko-KR')]))});
  $('#cSave').onclick=()=>{S.saveConfig({consentText:$('#consent').value,leadOn:$('#leadOn').checked});toast('저장했어요')};
}

/* ---- 업체별 결과 리포트 (해당 업체 것만, 순위 없음) ---- */
function report(){
  const comps=S.companies();repCid=repCid||comps[0].id;const c=S.company(+repCid);
  const log=S.log(),Q=S.config().reviewQs;
  const booths=B.dates.map(d=>({d,b:S.booths(d.iso).find(x=>x.cid===c.id)})).filter(x=>x.b);
  const visits=booths.map(({d,b})=>({d,b,n:new Set(log.filter(e=>e.type==='visit'&&e.day===d.iso&&e.code===b.code).map(e=>e.uid)).size}));
  const rv=reviewList().filter(r=>r.cid===c.id), L=S.leads().filter(l=>l.cid===c.id);
  const cons=new Set(log.filter(e=>e.type==='consult'&&e.cid===c.id).map(e=>e.uid)).size;
  body(`<div class="panel"><div class="ph"><span>업체 결과 리포트 · 한 장</span><span class="arow"><select id="repSel" style="padding:6px;border-radius:8px">${comps.map(x=>`<option value="${x.id}" ${x.id===c.id?'selected':''}>${esc(x.company)}</option>`).join('')}</select><button class="abtn o" id="repPrint">인쇄 / PDF</button><button class="abtn o" id="repDl">HTML 받기</button></span></div>
  <div class="pb" id="repDoc">${repHtml(c,visits,rv,L,cons,Q)}</div></div>`);
  $('#repSel').onchange=e=>{repCid=+e.target.value;report()};
  const doc=()=>`<!doctype html><meta charset="utf-8"><title>${esc(c.company)} 결과 리포트</title><style>body{font-family:-apple-system,"Malgun Gothic",sans-serif;color:#25304F;padding:24px;max-width:760px;margin:auto}h1{font-size:22px;margin:0}h2{font-size:15px;margin:18px 0 6px;color:#46558F}table{width:100%;border-collapse:collapse;font-size:12.5px}td,th{border-bottom:1px solid #ddd;padding:5px;text-align:left}.k{display:flex;gap:10px}.k div{flex:1;border:1px solid #ddd;border-radius:10px;padding:8px}.k b{font-size:22px;color:#E57B73;display:block}.small{font-size:11px;color:#6B7393}</style>${$('#repDoc').innerHTML}`;
  $('#repPrint').onclick=()=>{const w=window.open('','_blank');w.document.write(doc());w.document.close();w.focus();w.print()};
  $('#repDl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([doc()],{type:'text/html'}));a.download=`결과리포트_${c.company}.html`;a.click()};
}
function repHtml(c,visits,rv,L,cons,Q){
  return `<div class="small">2026 경남 에듀테크 시연 설명회 · 업체 결과 리포트 (해당 업체 자료만)</div>
  <h1 style="font:400 24px var(--pop)">${esc(c.company)} · ${esc(c.service)}</h1>
  <div class="kpi k" style="margin-top:10px">${visits.map(v=>`<div class="kp"><b>${v.n}</b><span>${v.d.label} ${v.b.code} 방문</span></div>`).join('')}<div class="kp"><b>${rv.length}</b><span>체험 후기</span></div><div class="kp"><b>${L.length}</b><span>연락 희망</span></div>${cons?`<div class="kp"><b>${cons}</b><span>상담 희망</span></div>`:''}</div>
  <h2 class="sub">체험 후기 모음</h2>${dist(Q,rv.map(r=>r.a||{}))}
  <div class="tbl" style="max-height:none;margin-top:8px"><table><thead><tr><th>날짜</th>${Q.map(q=>`<th>${esc(q.title)}</th>`).join('')}</tr></thead><tbody>${rv.map(r=>`<tr><td>${dayLbl(r.day)}</td>${fmtA(r.a,Q).map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${Q.length+1}" class="small">아직 없어요</td></tr>`}</tbody></table></div>
  <h2 class="sub">자료·연락 희망 명단 (제3자 제공 동의자)</h2>
  <div class="tbl" style="max-height:none"><table><thead><tr><th>이름</th><th>연락처</th><th>학교급</th><th>날짜</th></tr></thead><tbody>${L.map(l=>`<tr><td>${esc(l.name)}</td><td>${esc(l.contact)}</td><td>${esc(l.level)}</td><td>${dayLbl(l.day)}</td></tr>`).join('')||'<tr><td colspan="4" class="small">아직 없어요</td></tr>'}</tbody></table></div>
  <p class="small">다른 업체와의 비교·순위는 넣지 않았어요. 연락처는 동의 목적(서비스 안내·자료 발송) 안에서만 써 주세요.</p>`;
}

/* ---- 부스 배정 ---- */
function assign(){
  if(!draft)draft=JSON.parse(JSON.stringify(S.config().assign));
  const a=draft[asDay],comps=S.companies(),cnt={};Object.values(a).forEach(id=>{if(id)cnt[id]=(cnt[id]||0)+1});
  const opt=sel=>`<option value="">— 비움 —</option>`+comps.map(c=>`<option value="${c.id}" ${c.id===sel?'selected':''}>${esc(c.company)} · ${esc(c.service)}</option>`).join('');
  const cell=code=>`<div class="as ${code[0]==='B'?'b':''} ${a[code]&&cnt[a[code]]>1?'dup':''}"><span class="c">${code}</span><select data-c="${code}">${opt(a[code])}</select></div>`;
  const used=new Set(Object.values(a).filter(Boolean));
  body(`<div class="panel"><div class="ph"><span>부스 배정 · 가안 (자리는 배치도 고정)</span>${daySel(asDay,d=>{asDay=d;renderRoom()})}</div><div class="pb">
  <div class="arow"><button class="abtn c" id="asSave">저장</button><button class="abtn o" id="asCopy">다른 날로 복사</button><button class="abtn o" id="asReset">초안으로</button><button class="abtn o" id="asExp">JSON 내보내기</button><label class="abtn o">JSON 불러오기<input type="file" id="asImp" accept=".json" hidden></label></div>
  <div class="sub">시연 부스 A-1 ~ A-28</div><div class="asg">${Array.from({length:28},(_,i)=>cell('A-'+(i+1))).join('')}</div>
  <div class="sub">단골 상담 코너 B-1 ~ B-6</div><div class="asg">${Array.from({length:6},(_,i)=>cell('B-'+(i+1))).join('')}</div>
  <div class="sub">이날 배정 안 된 업체</div><div class="small">${comps.filter(c=>!used.has(c.id)).map(c=>esc(c.company)+' · '+esc(c.service)).join('<br>')||'모두 배정됨'}</div>
  <div class="sub">업체 추가 (늦은 신청)</div><div class="arow"><input id="ncCo" placeholder="업체명" style="flex:1;padding:8px;border:1.5px solid var(--line);border-radius:10px"><input id="ncSv" placeholder="서비스명" style="flex:1;padding:8px;border:1.5px solid var(--line);border-radius:10px"><button class="abtn" id="ncAdd">추가</button></div>
  <div class="sub">업체별 소개 자료 URL (선택)</div><div class="arow"><select id="docCo" style="padding:8px;border-radius:10px">${comps.map(c=>`<option value="${c.id}">${esc(c.company)}</option>`).join('')}</select><input id="docUrl" placeholder="https://..." style="flex:1;padding:8px;border:1.5px solid var(--line);border-radius:10px"><button class="abtn" id="docSave">저장</button></div></div></div>`);
  $$('#adBody select[data-c]').forEach(s=>s.onchange=()=>{a[s.dataset.c]=s.value?+s.value:null;renderRoom()});
  $('#asSave').onclick=()=>{S.saveConfig({assign:draft});toast('저장 · 앱에 바로 반영')};
  $('#asCopy').onclick=()=>{const o=B.dates.find(d=>d.iso!==asDay).iso;if(confirm(`${dayLbl(asDay)} 배정을 ${dayLbl(o)}에 덮어쓸까요?`)){draft[o]=JSON.parse(JSON.stringify(a));toast('복사함 (저장 눌러야 반영)')}};
  $('#asReset').onclick=()=>{if(confirm('초안 배정으로 되돌릴까요?')){draft=JSON.parse(JSON.stringify(B.assign));renderRoom()}};
  $('#asExp').onclick=()=>{const x=document.createElement('a');x.href=URL.createObjectURL(new Blob([JSON.stringify({assign:draft,extraCompanies:S.config().extraCompanies},null,1)],{type:'application/json'}));x.download='expo26_assign.json';x.click()};
  $('#asImp').onchange=e=>{const f=e.target.files[0];f&&f.text().then(t=>{try{const o=JSON.parse(t);draft=o.assign;if(o.extraCompanies)S.saveConfig({extraCompanies:o.extraCompanies});renderRoom();toast('불러옴 (저장 눌러야 반영)')}catch(err){toast('JSON 형식이 아니에요')}})};
  $('#ncAdd').onclick=()=>{const co=$('#ncCo').value.trim(),sv=$('#ncSv').value.trim();if(!co)return toast('업체명을 적어 주세요');const ex=S.config().extraCompanies;
    ex.push({id:Math.max(...S.companies().map(c=>c.id))+1,company:co,service:sv,category:'추가 신청 (분류 미정)',tag:'추가 신청',site:'',sites:[],late:true});S.saveConfig({extraCompanies:ex});renderRoom();toast('추가했어요')};
  const sd=()=>{$('#docUrl').value=S.config().introDocs[$('#docCo').value]||''};sd();$('#docCo').onchange=sd;
  $('#docSave').onclick=()=>{const d=S.config().introDocs;const u=$('#docUrl').value.trim();if(u)d[$('#docCo').value]=u;else delete d[$('#docCo').value];S.saveConfig({introDocs:d});toast('저장했어요')};
}

/* ---- 부스 QR 인쇄 ---- */
function qr(){
  const base=localStorage.getItem('expo26_qrbase')||(location.origin+location.pathname);
  body(`<div class="panel"><div class="ph"><span>부스 QR · 인쇄용 (월·화 같은 QR)</span></div><div class="pb">
  <div class="fld"><label>앱 주소 (QR에 들어갈 주소)</label><input id="qrBase" value="${esc(base)}"></div>
  <div class="arow" style="margin:10px 0"><button class="abtn c" id="qrMake">QR 만들기</button><button class="abtn t" id="qrPrint">인쇄</button><span class="small">휴대폰 기본 카메라로 찍으면 앱이 열리면서 체험 스탬프가 붙어요. QR이 안 될 때는 아래 4자리 코드를 앱에 입력.</span></div>
  <div id="qrGrid" class="qrgrid"></div></div></div>`);
  const make=()=>{const b=$('#qrBase').value.trim().replace(/[?#].*$/,'');localStorage.setItem('expo26_qrbase',b);
    const codes=[...Array.from({length:28},(_,i)=>'A-'+(i+1)),...Array.from({length:6},(_,i)=>'B-'+(i+1))];
    $('#qrGrid').innerHTML=codes.map(c=>{const q=qrcode(0,'M');q.addData(b+'?s='+c+'.'+S.stampTok(c));q.make();
      return `<div class="qrc"><div class="qk">${c}</div>${q.createSvgTag({cellSize:4,margin:2,scalable:true})}<div class="qt">체험 스탬프 받기</div><div class="qn">코드 ${S.stampTok(c)}</div></div>`}).join('')};
  const go=()=>{if(window.qrcode)return make();const s=document.createElement('script');s.src='qr.js?v=1';s.onload=make;s.onerror=()=>toast('QR 도구를 못 불러왔어요');document.head.appendChild(s)};
  $('#qrMake').onclick=go;$('#qrPrint').onclick=()=>{document.body.classList.add('qrprint');window.print();setTimeout(()=>document.body.classList.remove('qrprint'),500)};go();
}

/* ---- 이벤트 설정 ---- */
function event(){
  const C=S.config();if(!pz)pz={gifts:JSON.parse(JSON.stringify(C.gifts)),consolName:C.consolName,againPct:C.againPct,expectV:C.expectV,expectS:C.expectS,pace:C.pace,maxSpins:C.maxSpins,specialNoLose:C.specialNoLose,specialOn:C.specialOn,expectSurvey:C.expectSurvey,stock:null};
  const ds=B.dates,inp='padding:7px;border:1.5px solid var(--line);border-radius:8px';
  if(!pz.stock&&SY().stock){pz.stock={};Promise.all(ds.map(d=>SY().stock.get(d.iso).then(x=>pz.stock[d.iso]=x).catch(()=>pz.stock[d.iso]={}))).then(()=>{if(tab==='event')renderRoom()})}
  const st=(iso,k)=>+((pz.stock||{})[iso]||{})[k]||0;
  body(`<div class="panel"><div class="ph"><span>이벤트 설정</span><span>경품 뽑기 / 룰렛</span></div><div class="pb">
  <div class="fld"><label>모양</label><select id="evStyle"><option value="gacha" ${C.eventStyle==='gacha'?'selected':''}>뽑기 기계 모양</option><option value="roulette" ${C.eventStyle==='roulette'?'selected':''}>이벤트 룰렛</option></select></div>
  <div class="arow"><div class="fld" style="flex:1"><label>스탬프 몇 개 = 뽑기권 1장</label><input id="nSpin" type="number" min="1" value="${C.stampsPerSpin}"></div><div class="fld" style="flex:1"><label>경품 수령 확인 번호(운영진만)</label><input id="stPin" inputmode="numeric" value="${esc(C.staffPin)}"></div>
  <div class="fld" style="flex:1"><label>상담 코너 방문 1번 = 스탬프 몇 개</label><input id="cw" type="number" min="1" value="${C.consultWeight}"></div></div>
  <div class="arow" style="margin-top:10px;align-items:flex-end"><div class="fld" style="flex:1"><label>운영실 비밀번호 바꾸기 (6자 이상)</label><input id="npw" type="text" autocomplete="off" placeholder="새 비밀번호"></div><button class="abtn o" id="npwGo">바꾸기</button></div></div></div>
  <div class="panel"><div class="ph"><span>설문 스페셜 뽑기</span><span>설문 제출 → 뽑기권 1장</span></div><div class="pb">
  <div class="arow"><div class="fld" style="flex:1"><label>스페셜 뽑기</label><select id="spOn"><option value="1" ${pz.specialOn?'selected':''}>켜기 (설문 내면 뽑기권 1장)</option><option value="0" ${pz.specialOn?'':'selected'}>끄기 (설문은 추첨 응모만)</option></select></div>
  <div class="fld" style="flex:1"><label>당첨 방식</label><select id="spNL"><option value="1" ${pz.specialNoLose?'selected':''}>꽝 없음 (남은 경품 중에서 반드시 당첨)</option><option value="0" ${pz.specialNoLose?'':'selected'}>일반 확률 (일반 뽑기와 같게)</option></select></div>
  <div class="fld" style="flex:1"><label>하루 예상 설문 참여 수</label><input id="exSv" type="number" min="0" value="${pz.expectSurvey}"></div></div>
  <p class="small" style="margin:8px 0 0">1인 1회로 고정이에요(같은 휴대폰 브라우저 기준). 스페셜로 나간 경품도 아래 표의 <b>같은 재고</b>에서 빠지고 '나감'에 함께 잡혀요. 하루 최대 뽑기 횟수에는 넣지 않아요. 경품이 모두 나가면 스페셜도 당첨이 안 돼요.</p></div></div>
  <div class="panel"><div class="ph"><span>경품 수량과 확률</span><span>수량만 넣으면 확률은 자동</span></div><div class="pb">
  <p class="small" style="margin-top:0">경품 이름과 날짜별 <b>총 수량</b>만 넣어 주세요. 남은 수량 안에서만 당첨되고, 다 나가면 더 안 나와요. 지금 값은 확정 전 <b>임시 예시</b>예요.</p>
  <div class="arow"><div class="fld" style="flex:1"><label>하루 예상 방문 선생님 수</label><input id="exV" type="number" min="1" value="${pz.expectV}"></div><div class="fld" style="flex:1"><label>1인 평균 뽑기 횟수</label><input id="exS" type="number" min="0.1" step="0.1" value="${pz.expectS}"></div><div class="fld" style="flex:1"><label>1인당 하루 최대 뽑기(0=제한 없음)</label><input id="mxS" type="number" min="0" value="${pz.maxSpins}"></div></div>
  <div class="tbl" style="margin-top:10px"><table><thead><tr><th>경품 이름</th>${ds.map(d=>`<th>${d.label} 수량</th>`).join('')}${ds.map(d=>`<th>${d.label} 나감</th>`).join('')}<th>예상 확률</th><th></th></tr></thead><tbody>
  ${pz.gifts.map((g,i)=>`<tr><td><input data-g="${i}" data-k="name" value="${esc(g.name)}" style="${inp};width:100%;min-width:120px"></td>${ds.map(d=>`<td><input data-g="${i}" data-q="${d.iso}" type="number" min="0" value="${+(g.qty&&g.qty[d.iso])||0}" style="${inp};width:74px"></td>`).join('')}${ds.map(d=>`<td class="n">${st(d.iso,'g'+i)}</td>`).join('')}<td class="n" data-pct="${i}"></td><td><button class="abtn o" data-del="${i}">×</button></td></tr>`).join('')}
  <tr><td><input id="csN" value="${esc(pz.consolName)}" style="${inp};width:100%"></td>${ds.map(()=>'<td class="small">남는 만큼</td>').join('')}${ds.map(d=>`<td class="n">${st(d.iso,'c')}</td>`).join('')}<td class="n" id="pctC"></td><td></td></tr>
  </tbody></table></div>
  <div class="arow" style="margin-top:8px"><button class="abtn o" id="pzAdd">+ 경품</button><label class="small"><input type="checkbox" id="pcOn" ${pz.pace?'checked':''}> 시간대 쏠림 방지(10~17시에 걸쳐 나눠 풀기)</label><span class="small">꽝일 때 '한 번 더!' 확률 <input id="agP" type="number" min="0" max="50" value="${pz.againPct}" style="${inp};width:60px"> %</span></div>
  <div class="small" id="calcOut" style="margin-top:10px;padding:10px;border-radius:10px;background:#f4f1e8;color:var(--ink)"></div>
  <div class="arow" style="margin-top:10px"><button class="abtn c" id="evSave">저장</button><span class="small">저장하면 앱에 바로 반영돼요. '나감'은 서버에 기록된 실제 당첨 수예요.</span></div></div></div>`);
  const read=()=>{$$('#adBody [data-g][data-k]').forEach(x=>pz.gifts[x.dataset.g].name=x.value);$$('#adBody [data-q]').forEach(x=>{const g=pz.gifts[x.dataset.g];g.qty=g.qty||{};g.qty[x.dataset.q]=Math.max(0,+x.value||0)});
    pz.consolName=$('#csN').value.trim()||'다음 기회에 · 응원할게요';pz.expectV=Math.max(1,+$('#exV').value||1);pz.expectS=Math.max(.1,+$('#exS').value||1);pz.maxSpins=Math.max(0,+$('#mxS').value||0);pz.pace=$('#pcOn').checked;pz.specialNoLose=$('#spNL').value==='1';pz.specialOn=$('#spOn').value==='1';pz.expectSurvey=Math.max(0,+$('#exSv').value||0);pz.againPct=Math.max(0,Math.min(50,+$('#agP').value||0))};
  const calc=()=>{read();const nSpin=Math.max(1,+$('#nSpin').value||7);const Nn=Math.round(pz.expectV*pz.expectS),Ns=pz.specialOn?pz.expectSurvey:0,N=Math.max(1,Nn+Ns);const per=ds.map(d=>pz.gifts.reduce((a,g)=>a+(+(g.qty&&g.qty[d.iso])||0),0));
    pz.gifts.forEach((g,i)=>{const el=document.querySelector(`[data-pct="${i}"]`);if(el)el.textContent=ds.map(d=>((+(g.qty&&g.qty[d.iso])||0)/N*100).toFixed(1)+'%').join(' / ')});
    $('#pctC').textContent=ds.map((d,k)=>Math.max(0,(1-per[k]/N)*100).toFixed(1)+'%').join(' / ');
    const sNeed=pz.specialOn&&pz.specialNoLose?Ns:0;
    $('#calcOut').innerHTML=`하루 예상 뽑기 <b>${N}회</b> = 일반 ${Nn}회(선생님 ${pz.expectV}명 × ${pz.expectS}회)${pz.specialOn?` + 스페셜 ${Ns}회(설문 참여 예상)`:''} · 준비 수량 ${ds.map((d,k)=>`${d.label} <b>${per[k]}개</b>`).join(', ')} · 총 <b>${per.reduce((a,b)=>a+b,0)}개</b><br>`+
      `<span class="small">참고: 스탬프 ${nSpin}개 = 뽑기권 1장이면 부스 ${nSpin}곳을 돌아야 1번, ${nSpin*2}곳이면 2번이에요(후기 보너스 제외). '1인 평균 뽑기 횟수'는 이 기준으로 잡아 주세요.</span><br>`+
      ds.map((d,k)=>{if(per[k]>N)return `<span style="color:var(--coral2)">${d.label}: 준비 수량이 예상 뽑기보다 많아요. ${per[k]-N}개쯤 남을 수 있어요.</span>`;
        if(sNeed){const rest=per[k]-sNeed;return rest<0?`<span style="color:var(--coral2)">${d.label}: 스페셜(꽝 없음) ${sNeed}회를 채우기에 ${-rest}개 모자라요. 뒤에 설문한 선생님은 경품이 없을 수 있어요.</span>`:`${d.label}: 스페셜 ${sNeed}개는 꽝 없이 나가고, 일반 뽑기 ${Nn}회에는 약 ${rest}개가 돌아가요(당첨 약 ${Nn?Math.min(100,Math.round(rest/Nn*100)):0}%)`}
        return `${d.label}: 뽑기 ${N}회 중 당첨 약 ${Math.round(per[k]/N*100)}%, 꽝 약 ${Math.round((1-per[k]/N)*100)}%`}).join('<br>')+
      `<br>표의 '예상 확률'은 일반·스페셜을 합친 전체 뽑기 기준이에요. 방문이 예상보다 많으면 당첨률이 내려가고, 적으면 끝날 무렵 남을 수 있어요. 수량이 0인 경품은 나오지 않아요.`};
  $$('#adBody .pb input').forEach(x=>x.oninput=calc);$$('#adBody .pb select').forEach(x=>x.onchange=calc);calc();
  $$('#adBody [data-del]').forEach(x=>x.onclick=()=>{read();if(pz.gifts.length<=1)return toast('경품은 1개 이상');pz.gifts.splice(+x.dataset.del,1);renderRoom()});
  $('#pzAdd').onclick=()=>{read();if(pz.gifts.length>=8)return toast('경품은 8종까지');const q={};ds.forEach(d=>q[d.iso]=0);pz.gifts.push({name:'새 경품',qty:q});renderRoom()};
  $('#npwGo').onclick=async()=>{const v=$('#npw').value.trim();if(v.length<6)return toast('6자 이상으로 적어 주세요');try{await SY().adminSetPassword(v);$('#npw').value='';toast('비밀번호를 바꿨어요. 다음 로그인부터 새 비밀번호예요')}catch(e){toast(/recent/.test(e&&e.code||'')?'잠그기 후 다시 로그인하고 바꿔 주세요':'바꾸지 못했어요')}};
  $('#evSave').onclick=()=>{read();S.saveConfig({gifts:pz.gifts,consolName:pz.consolName,againPct:pz.againPct,expectV:pz.expectV,expectS:pz.expectS,pace:pz.pace,maxSpins:pz.maxSpins,specialNoLose:pz.specialNoLose,specialOn:pz.specialOn,expectSurvey:pz.expectSurvey,eventStyle:$('#evStyle').value,stampsPerSpin:Math.max(1,+$('#nSpin').value||7),consultWeight:Math.max(1,+$('#cw').value||1),staffPin:($('#stPin').value||'1214').trim()});toast('저장했어요')};
}

/* ---- 추첨 ---- */
function draw(){
  const list=S.raffle(),win=S.get(S.K.draw,[]);
  body(`<div class="panel"><div class="ph"><span>추첨 · 설문 응모자 (업체 제공 안 함)</span><span>${list.length}명</span></div><div class="pb">
  <div class="arow"><label class="small" style="margin:0;font-weight:800">당첨 인원</label><input id="drN" type="number" value="5" min="1" style="width:70px;padding:7px;border:1.5px solid var(--line);border-radius:8px"><button class="abtn c" id="drGo">추첨하기</button><button class="abtn o" id="drClear">결과 지우기</button>
  <label class="small" style="margin:0"><input type="checkbox" id="wc" ${withContact?'checked':''}> 내보내기에 연락처 포함</label><button class="abtn t" id="drCsv">당첨자 CSV</button><button class="abtn o" id="enCsv">응모자 CSV</button></div>
  ${win.length?`<div class="sub">당첨자</div>`+win.map((w,i)=>`<div class="arow" style="justify-content:space-between;background:#fff;border:2px solid var(--coral);border-radius:10px;padding:8px 12px;margin-top:6px"><span><b style="color:var(--coral2)">${i+1}</b> ${esc(w.name)} · ${esc(w.level||'-')}</span><span style="font:700 12px var(--mono)">${w.no} · ${mask(w.tel)}</span></div>`).join(''):''}
  <div class="sub">응모 목록</div><div class="tbl"><table><thead><tr><th>번호</th><th>이름</th><th>학교급</th><th>연락처</th><th>날짜</th></tr></thead><tbody>${list.map(r=>`<tr><td style="font:700 12px var(--mono)">${r.no}${r.test?' <span class="small">test</span>':''}</td><td>${esc(r.name)}</td><td>${esc(r.level||'-')}</td><td>${mask(r.tel)}</td><td>${dayLbl(r.day)}</td></tr>`).join('')||'<tr><td colspan="5" class="small">응모자가 없어요</td></tr>'}</tbody></table></div></div></div>`);
  $('#wc').onchange=e=>withContact=e.target.checked;
  const rows=a=>a.map(r=>[r.no,r.name,r.level,withContact?r.tel:mask(r.tel),dayLbl(r.day)]);
  $('#drCsv').onclick=()=>csv('추첨_당첨자.csv',['번호','이름','학교급','연락처','날짜'],rows(win));
  $('#enCsv').onclick=()=>csv('추첨_응모자.csv',['번호','이름','학교급','연락처','날짜'],rows(list));
  $('#drGo').onclick=()=>{const prev=new Set(win.map(w=>w.no));const pool=list.filter(r=>!prev.has(r.no));const n=Math.min(+$('#drN').value||1,pool.length);if(!n)return toast('추첨할 응모자가 없어요');
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}S.set(S.K.draw,win.concat(pool.slice(0,n)));renderRoom();toast(n+'명 뽑았어요')};
  $('#drClear').onclick=()=>{if(confirm('당첨 결과를 지울까요?')){S.set(S.K.draw,[]);renderRoom()}};
}

/* ---- 테스트 ---- */
function test(){
  body(`<div class="panel"><div class="ph"><span>테스트 · 행사 전 점검용</span></div><div class="pb">
  <p class="small" style="margin-top:0">가상 방문자는 이 화면에서만 보이고 서버에는 올라가지 않아요(새로고침하면 사라져요).</p>
  <div class="arow" style="margin-top:8px"><button class="abtn t" id="tsGen">가상 방문자 120명</button><button class="abtn o" id="tsCons">상담 코너 테스트 배정</button><button class="abtn c" id="tsWipe">서버 기록 비우기</button></div></div></div>`);
  $('#tsCons').onclick=()=>{const c=S.config(),a=c.assign;
    B.dates.forEach((d,di)=>{const other=B.dates[1-di].iso;const used=new Set(Object.values(a[d.iso]).filter(Boolean));
      const cand=Object.entries(a[other]).filter(([k,v])=>k[0]==='A'&&v&&!used.has(v)).map(([k,v])=>v).concat(S.companies().filter(x=>!used.has(x.id)).map(x=>x.id));
      const uniq=[...new Set(cand)].filter(id=>!used.has(id));for(let i=1;i<=6;i++)a[d.iso]['B-'+i]=uniq[i-1]||null});
    S.saveConfig({assign:a});draft=null;toast('상담 코너에 다른 날 시연 업체를 넣었어요(테스트)')};
  $('#tsGen').onclick=()=>{const log=S.log(),r=S.raffle(),L=S.leads(),Q=S.config().reviewQs,names=['별빛쌤','하늘','민트','라온','윤슬','다솜','새봄','도토리'],lv=['초등','중등','고등','특수'];
    for(let p=0;p<120;p++){const uid='t'+Math.random().toString(36).slice(2,8),day=B.dates[p%2].iso;log.push({t:Date.now(),type:'join',uid,level:lv[p%4],day,test:true});
      S.booths(day).filter(b=>b.c).sort(()=>Math.random()-.5).slice(0,3+Math.floor(Math.random()*10)).forEach(b=>{
        log.push({t:Date.now(),type:'visit',uid,day,code:b.code,cid:b.cid,test:true});
        if(Math.random()<.4){const a={};Q.forEach(q=>{if(q.type==='stars')a[q.id]=3+Math.floor(Math.random()*3);else if(q.type==='chips')a[q.id]=q.options.filter(()=>Math.random()<.35);else if(q.type==='choice')a[q.id]=q.options[Math.floor(Math.random()*q.options.length)];else if(Math.random()<.3)a[q.id]='수업에 써 보고 싶어요'});log.push({t:Date.now(),type:'review',uid,day,code:b.code,cid:b.cid,a,test:true})}
        if(b.type==='consult'&&Math.random()<.5)log.push({t:Date.now(),type:'consult',uid,day,code:b.code,cid:b.cid,test:true});
        if(Math.random()<.06)L.push({uid,cid:b.cid,company:b.c.company,service:b.c.service,name:names[p%8]+p,contact:'test'+p+'@example.com',level:lv[p%4],day,t:Date.now(),test:true})});
      {const G=S.config().gifts,cn=S.config().consolName,pick=nl=>(nl||Math.random()<.4)?G[Math.floor(Math.random()*G.length)].name:cn;if(Math.random()<.45)log.push({t:Date.now(),type:'spin',uid,day,prize:pick(false),kind:'normal',test:true});var tsPick=pick}
      if(Math.random()<.5){log.push({t:Date.now(),type:'survey',uid,day,test:true});if(S.config().specialOn)log.push({t:Date.now(),type:'spin',uid,day,prize:tsPick(S.config().specialNoLose),kind:'special',test:true});r.push({no:'R-'+String(r.length+1).padStart(4,'0'),uid,name:names[p%8]+(p+1),level:lv[p%4],tel:Math.random()<.6?'010'+String(Math.floor(1e7+Math.random()*9e7)):'',day,t:Date.now(),test:true})}}
    S.set(S.K.log,log);S.saveRaffle(r);S.saveLeads(L);toast('가상 방문자 120명')};
  $('#tsWipe').onclick=async()=>{if(prompt('방문·후기·응모·연락 희망·상담 요청 기록을 서버에서 모두 지워요(배정·설정은 유지). 계속하려면 "비우기"라고 적어 주세요.')!=='비우기')return;try{await SY().adminWipeRecords();toast('기록을 비웠어요');renderRoom()}catch(e){toast('지우지 못했어요')}};
}
checkHash();
})();
