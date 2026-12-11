/* 서버 연결 (Firebase: coolhot1274 > gne-edutech-expo)
 * - 선생님: 익명 로그인. 내 기록은 내 문서에만 쓰고(users/leads/raffle/surveys/{내 uid}), 남의 기록은 못 읽음.
 * - 운영실: 같은 화면에서 비밀번호 → 운영 계정 로그인(별도 인스턴스라 선생님 기록과 안 섞임).
 * - 서버가 안 닿아도 앱은 localStorage로 그대로 돌아가고, 다시 연결되면 올라감.
 * 연락처: 추첨(raffle)과 업체 제공용(leads)은 컬렉션을 따로 둠.
 */
(function(){
const S=window.Store,K=S.K;
const FB={apiKey:"AIzaSyCOnBdBPU54t6qSfUQbLeGxWVg7EvZ6SO8",authDomain:"gne-edutech-expo.firebaseapp.com",projectId:"gne-edutech-expo",storageBucket:"gne-edutech-expo.firebasestorage.app",messagingSenderId:"517280262223",appId:"1:517280262223:web:46012714452424dd57e23a"};
const ADMIN_EMAIL='ops@gne-edutech-expo.firebaseapp.com';
const X=window.ExpoSync={ok:false,uid:null,admin:false,state:'off',adminData:null,listeners:[]};
const emit=()=>{X.listeners.forEach(f=>{try{f(X)}catch(e){}});window.dispatchEvent(new Event('expo-sync'))};
const orig={saveMe:S.saveMe,addLog:S.addLog,saveLeads:S.saveLeads,saveRaffle:S.saveRaffle,addSurvey:S.addSurvey,saveConfig:S.saveConfig,log:S.log,raffle:S.raffle,leads:S.leads,surveys:S.surveys,set:S.set,get:S.get};
let app,auth,db,aapp=null,aauth=null,adb=null,user=null,timer=null;
const err=e=>{console.warn('[expo sync]',e&&e.code||e);X.lastError=String(e&&e.code||e);emit()};
const hash6=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return 100000+((h>>>0)%900000)};
const myUid=()=>{const m=orig.get(K.me,null);return m&&m.uid};

/* ---- 응모 번호: 기기마다 겹치지 않게(내 id 해시 6자리). 앱은 list.length+1 로 번호를 만든다 ---- */
S.raffle=function(){
  if(X.admin&&X.adminData)return X.adminData.raffle;
  const l=orig.raffle().filter(Boolean);if(l.some(r=>r&&r.uid===myUid()))return l;
  const a=l.slice();a.length=hash6(myUid()||Math.random())-1;return a};
S.saveRaffle=function(list){list=Array.from(list||[]).filter(Boolean);
  if(X.admin&&X.adminData){X.adminData.raffle=list;return}
  orig.saveRaffle(list);pushDoc('raffle',{items:list.filter(r=>r.uid===myUid()&&!r.test)})};
S.leads=function(){return X.admin&&X.adminData?X.adminData.leads:orig.leads()};
S.saveLeads=function(l){if(X.admin&&X.adminData){X.adminData.leads=l;return}
  orig.saveLeads(l);pushDoc('leads',{items:l.filter(r=>r.uid===myUid()&&!r.test)})};
S.surveys=function(){return X.admin&&X.adminData?X.adminData.surveys:orig.surveys()};
S.addSurvey=function(r){orig.addSurvey(r);pushDoc('surveys',{items:orig.surveys().filter(x=>x.uid===myUid())})};
S.log=function(){return X.admin&&X.adminData?X.adminData.log:orig.log()};
S.saveMe=function(m){orig.saveMe(m);sched()};
S.addLog=function(e){orig.addLog(e);sched()};
S.set=function(k,v){
  if(X.admin&&X.adminData&&k===K.log){X.adminData.log=v;return}
  orig.set(k,v);
  if(X.admin&&k===K.draw&&adb)adb.doc('config/draw').set({win:v,upd:Date.now()}).catch(err)};
S.saveConfig=function(patch){orig.saveConfig(patch);
  if(X.admin&&adb){const c=Object.assign({},orig.get(K.cfg,{}));delete c.adminPw;adb.doc('config/main').set({cfg:c,upd:Date.now()}).catch(err)}};

if(!window.firebase||!firebase.firestore){X.state='local';console.warn('[expo] 서버 모듈을 못 불러와 이 기기에만 저장합니다');return}
try{app=firebase.initializeApp(FB);auth=firebase.auth();db=firebase.firestore();
  db.enablePersistence({synchronizeTabs:true}).catch(()=>{});X.ok=true;X.state='connecting';X.db=db}catch(e){err(e);X.state='local';return}

function pushDoc(col,data){if(!user)return;const m=orig.get(K.me,null);
  db.doc(col+'/'+user.uid).set(Object.assign({uid:user.uid,lid:m&&m.uid||null,upd:Date.now()},data)).catch(err)}
function pushMe(){timer=null;if(!user)return;const m=orig.get(K.me,null);if(!m||!m.level&&!Object.keys(m.stamps||{}).length&&!m.name)return;
  const log=orig.log().filter(e=>!e.test&&e.uid===m.uid).slice(-400);
  db.doc('users/'+user.uid).set({uid:user.uid,lid:m.uid,me:JSON.parse(JSON.stringify(m)),log,upd:Date.now()}).catch(err)}
function sched(){if(!X.ok)return;clearTimeout(timer);timer=setTimeout(pushMe,2500)}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&timer){clearTimeout(timer);pushMe()}});
addEventListener('pagehide',()=>{if(timer){clearTimeout(timer);pushMe()}});

auth.onAuthStateChanged(u=>{
  if(!u){auth.signInAnonymously().catch(e=>{err(e);X.state='local';emit()});return}
  user=u;X.uid=u.uid;X.state='online';emit();
  /* 운영실에서 바꾼 설정(배정·문항·경품·상담 시간표)을 바로 받기 */
  db.doc('config/main').onSnapshot(s=>{if(!s.exists)return;const c=s.data().cfg||{};const cur=JSON.stringify(orig.get(K.cfg,{}));const nx=JSON.stringify(c);
    if(cur!==nx&&!(X.admin&&X.dirty)){orig.set(K.cfg,c);window.__expo&&window.__expo.renderAll&&window.__expo.renderAll();emit()}},err);
  sched();
  /* 예전에 서버 없이 쌓인 내 응모·연락 희망도 올림 */
  const mu=myUid();if(mu){const r=orig.raffle().filter(x=>x&&x.uid===mu&&!x.test);if(r.length)pushDoc('raffle',{items:r});
    const l=orig.leads().filter(x=>x.uid===mu&&!x.test);if(l.length)pushDoc('leads',{items:l})}
});

/* ---- 상담 예약·매칭 요청 ---- */
X.consults={
  mine(cb){if(!user)return()=>{};return db.collection('consults').where('uid','==',user.uid).onSnapshot(q=>cb(q.docs.map(d=>Object.assign({id:d.id},d.data()))),err)},
  add(data){if(!user)return Promise.reject(new Error('offline'));return db.collection('consults').add(Object.assign({},data,{uid:user.uid,status:'wait',t:Date.now(),upd:Date.now()}))},
  cancel(id){return db.doc('consults/'+id).update({status:'cancel',upd:Date.now()})},
  all(cb){if(!adb)return()=>{};return adb.collection('consults').onSnapshot(q=>cb(q.docs.map(d=>Object.assign({id:d.id},d.data()))),err)},
  update(id,patch){return adb.doc('consults/'+id).update(Object.assign({upd:Date.now()},patch))},
  remove(id){return adb.doc('consults/'+id).delete()}
};

/* ---- 자판기 경품 재고(날짜별 나간 수). 남은 수량 안에서만 뽑히게 서버에서 한 건씩 처리 ---- */
X.stock={
  draw(day,choose){const ref=db.doc('stock/'+day);return db.runTransaction(async tx=>{const sn=await tx.get(ref);const cur=sn.exists?sn.data():{};const key=choose(cur);const up={};up[key]=(+cur[key]||0)+1;if(sn.exists)tx.update(ref,up);else tx.set(ref,up);return key})},
  bump(day,key){const up={};up[key]=firebase.firestore.FieldValue.increment(1);return db.doc('stock/'+day).set(up,{merge:true})},
  get(day){return (X.admin&&adb?adb:db).doc('stock/'+day).get().then(sn=>sn.exists?sn.data():{})}
};

/* ---- 운영실 ---- */
X.adminLogin=async function(pw){
  if(!aapp){aapp=firebase.initializeApp(FB,'ops');aauth=aapp.auth();adb=aapp.firestore()}
  await aauth.setPersistence(firebase.auth.Auth.Persistence.SESSION).catch(()=>{});
  await aauth.signInWithEmailAndPassword(ADMIN_EMAIL,pw);
  X.admin=true;await X.adminLoad();emit();return true};
X.adminResume=async function(){ /* 새로고침해도 같은 탭이면 운영실 유지 */
  if(!aapp){aapp=firebase.initializeApp(FB,'ops');aauth=aapp.auth();adb=aapp.firestore()}
  const u=await new Promise(r=>{const off=aauth.onAuthStateChanged(x=>{off();r(x)})});
  if(u&&u.email===ADMIN_EMAIL){X.admin=true;await X.adminLoad();emit();return true}return false};
X.adminSetPassword=async function(pw){if(!aauth||!aauth.currentUser)throw new Error('login');await aauth.currentUser.updatePassword(pw)};
X.adminLogout=async function(){X.admin=false;X.adminData=null;if(aauth)await aauth.signOut().catch(()=>{});emit()};
X.adminLoad=async function(){
  const [us,ls,rs,ss,dr]=await Promise.all(['users','leads','raffle','surveys'].map(c=>adb.collection(c).get()).concat([adb.doc('config/draw').get()]));
  const log=[],people=[];us.forEach(d=>{const x=d.data();(x.log||[]).forEach(e=>log.push(e));if(x.me){const m=x.me;people.push({uid:x.lid,name:m.name,level:m.level,upd:x.upd,stamps:Object.keys(m.stamps||{}).length,reviews:Object.keys(m.reviews||{}).length,spins:(m.spins||[]).filter(z=>!z.test),surveyDone:!!m.surveyDone,special:m.special||null,raffleNo:m.raffleNo||''})}});
  const flat=q=>{const a=[];q.forEach(d=>(d.data().items||[]).forEach(i=>a.push(i)));return a};
  X.adminData={log:log.sort((a,b)=>a.t-b.t),raffle:flat(rs).sort((a,b)=>a.t-b.t),leads:flat(ls),surveys:flat(ss),people,loaded:Date.now(),counts:{users:us.size}};
  orig.set(K.draw,dr.exists?(dr.data().win||[]):[]);
  return X.adminData};
/* 행사 전 테스트 기록 비우기(설정·배정은 유지) */
X.adminWipeRecords=async function(){
  for(const c of ['users','leads','raffle','surveys','consults','stock']){const q=await adb.collection(c).get();let b=adb.batch(),n=0;
    for(const d of q.docs){b.delete(d.ref);if(++n%400===0){await b.commit();b=adb.batch()}}await b.commit()}
  await adb.doc('config/draw').delete().catch(()=>{});orig.set(K.draw,[]);await X.adminLoad()};
})();
