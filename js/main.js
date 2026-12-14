// 星尾夜巡｜啟動：輸入、主迴圈、讀檔開局
// ================= 輸入 =================
const KMAP={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',arrowdown:'down',s:'down'};
window.addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='TEXTAREA')return;
  const k=(e.key||'').toLowerCase(); if(KMAP[k])keys[KMAP[k]]=true;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(R.state==='play'){ if(k>='1'&&k<='4'){ manualDash=1; castSkill(+k-1); manualDash=0; } if(k==='t')setAuto(!S.auto); if(k==='p'||k==='escape')pause(true); }
  else if(R.state==='pause'&&(k==='p'||k==='escape'))pause(false);
});
window.addEventListener('keyup',e=>{ const k=(e.key||'').toLowerCase(); if(KMAP[k])keys[KMAP[k]]=false; });
window.addEventListener('blur',()=>{ for(const k in keys)keys[k]=false; drag.id=null; });
function toLogical(e){ const r=box.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]; }
box.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||R.state!=='play'||!P)return;
  if(window.innerWidth<960&&curTab)closeSheet();
  drag.id=e.pointerId; try{box.setPointerCapture(e.pointerId);}catch(err){}
  const [x,y]=toLogical(e); drag.sx=x; drag.sy=y; drag.px=P.x; drag.py=P.y; drag.tx=P.x; drag.ty=P.y; ac();
});
box.addEventListener('pointermove',e=>{ if(e.pointerId!==drag.id)return; const [x,y]=toLogical(e); drag.tx=clamp(drag.px+(x-drag.sx)*1.2,50,W-50); drag.ty=clamp(drag.py+(y-drag.sy)*1.2,110,H-30); });
const endDrag=e=>{ if(e.pointerId===drag.id)drag.id=null; };
box.addEventListener('pointerup',endDrag); box.addEventListener('pointercancel',endDrag);
for(let i=0;i<4;i++)$('sk'+i).addEventListener('click',()=>{ ac(); manualDash=1; castSkill(i); manualDash=0; });
function setAuto(v){ S.auto=v; const b=$('btnAuto'); b.classList.toggle('on',v); b.textContent=v?'AUTO 開':'AUTO 關'; }
function updAdv(){ const b=$('btnAdv'); b.classList.toggle('on',S.advance); b.textContent=S.advance?'推進中':'停留中'; }
$('btnAuto').addEventListener('click',()=>{ setAuto(!S.auto); banner(S.auto?'AUTO 開':'AUTO 關',S.auto?'琉璃會自己走位和放技能':'拖曳走位、自己按技能；普攻仍會自動打'); save(); });
$('btnAdv').addEventListener('click',()=>{ S.advance=!S.advance; updAdv(); banner(S.advance?'自動推進':'停留在本關',S.advance?'清完就前進下一關':'反覆清這一關刷金幣'); save(); if(curTab==='set')renderPage(); });
function pause(v){ if(v&&R.state==='play')R.state='pause'; else if(!v&&R.state==='pause')R.state='play'; }
$('btnPause').addEventListener('click',()=>{ if(R.state==='play')pause(true); else if(R.state==='pause')pause(false); });

function startRun(stage){
  R.trans=null; R.bossPending=false;
  R.pb=[];R.eb=[];R.en=[];R.tg=[];R.fx=[];R.parts=[];R.floats=[];R.boss=null;R.skCd=[0,0,0,0];
  resetHero(); setStage(stage||S.stage||1); R.state='play'; $('title').classList.add('hidden'); setAuto(S.auto); updAdv(); updHud(); save(); if(curTab)renderPage();
}
$('btnStart').addEventListener('click',()=>{ ac(); S.started=true; startRun(S.stage); beep(523,.08,'square',.04); setTimeout(()=>beep(784,.1,'square',.04),90); });

// ================= 迴圈 =================
let last=0,acc=0,perfN=0,perfT=0;
function setLQ(v){ LQ=v; fit(); }
function frame(ts){
  requestAnimationFrame(frame);
  let dt=(ts-last)/1000; last=ts; if(!(dt>0))dt=STEP; dt=Math.min(dt,.1);
  beepBudget=3;
  if(R.state==='play'&&P){ acc+=dt; let n=0; while(acc>=STEP&&n<4){ tick(); acc-=STEP; n++; } if(n>=4)acc=0;
    if(S.gfx==='auto'&&!LQ&&!document.hidden){ perfN++; perfT+=dt; if(perfN>=120){ if(perfT/perfN>1/42){ setLQ(true); banner('已切換成流暢模式','畫面會簡化一點，跑起來更順；可在設定改回'); } perfN=0; perfT=0; } } }
  draw();
}
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){ hiddenAt=Date.now(); save(); }
  else if(hiddenAt){ const sec=(Date.now()-hiddenAt)/1000; hiddenAt=0; acc=0; if(R.state!=='title')offline(sec); }
});
window.addEventListener('pagehide',save);

const had=load(); LQ=S.gfx==='smooth';
buildBg(regionIdx(S.stage)); resetHero(); fit(); updHud(); updAdv(); setAuto(S.auto); updArena();
if(had&&S.started){ $('btnStart').textContent='繼續夜巡（'+stageLabel(S.stage)+'）'; offline((Date.now()-S.lastSave)/1000); }
if(window.innerWidth>=960)openTab('upg');
requestAnimationFrame(frame);

window.__G={MONS,BOSSES,drawEnemy,drawBoss,setLQ:v=>{LQ=!!v},S:()=>S,setS:v=>{S=v},R,P:()=>P,tick,draw,setStage,doDraw,prestige,soulGain,upgCost,UPGS,SKILLS,skCost,RUNES,runeCost,hurtHero,TREE,NODE,treeCost,canTree,treeRefund,treePts,brPts,load,drawCostGold,wMulFor,atkStat,hpStat,dpsEst,startRun,castSkill,renderPage,openTab,WEAPONS,pgUpg,pgEq,pgGacha,pgGrow,pgSet,hpBase,atkBase,goldBase};
