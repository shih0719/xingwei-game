// 星尾夜巡｜能力值：五項能力值、符文、遺物、各項數值計算、強化頁
// ---- 五項能力值：金幣升級，顯示值 = 10 + 等級（加上武器加成） ----
const UPGS=[
  {id:'str',n:'力量',sh:'力',col:'#ff9a9a',base:10,g:1.075,ef:'攻擊力'},
  {id:'agi',n:'敏捷',sh:'敏',col:'#9fe0a8',base:80,g:1.091,max:50,ef:'攻擊速度、移動速度'},
  {id:'vit',n:'體質',sh:'體',col:'#ffd36b',base:12,g:1.08,ef:'生命、減傷'},
  {id:'int',n:'智力',sh:'智',col:'#c4a6ff',base:60,g:1.108,ef:'技能傷害、技能冷卻'},
  {id:'luk',n:'幸運',sh:'運',col:'#7cc8ff',base:50,g:1.108,ef:'暴擊率、暴擊傷害、金幣'}];
const OLD_UPG={atk:[10,1.15],hp:[12,1.16],spd:[80,1.4],crit:[50,1.38],cdmg:[50,1.27],gold:[80,1.3]};
const W_STAT=['str','vit','agi','int','luk'];
const W_STATB=[2,4,6,9,12,16];
const RUNES=[
  {id:'power',n:'力量符文',d:l=>'攻擊 +'+(l*6)+'%'},
  {id:'guard',n:'守護符文',d:l=>'生命 +'+(l*6)+'%'},
  {id:'swift',n:'迅捷符文',d:l=>'攻擊速度 +'+(l*2)+'%',max:25},
  {id:'greed',n:'貪婪符文',d:l=>'金幣 +'+(l*5)+'%'},
  {id:'ruin',n:'破滅符文',d:l=>'暴擊傷害 +'+(l*8)+'%'}];
const runeCost=l=>Math.ceil(2*Math.pow(1.22,l));
const RELICS=[
  {id:'bell',n:'貪財銅鈴',d:'金幣 +20%',gold:.2},
  {id:'fang',n:'狼牙護符',d:'攻擊 +15%',atk:.15},
  {id:'pin',n:'新月髮簪',d:'攻擊 +10%、生命 +10%',atk:.1,hp:.1},
  {id:'sand',n:'沙漏耳墜',d:'技能冷卻 -6%',cd:.06},
  {id:'eye',n:'鷹眼單片鏡',d:'暴擊率 +3 點',crit:3},
  {id:'wing',n:'風羽披肩',d:'攻擊速度 +6%',spd:.06},
  {id:'wick',n:'不熄燈芯',d:'生命 +20%',hp:.2},
  {id:'vial',n:'星屑小瓶',d:'金幣 +35%',gold:.35}];

const CODEX_T=[30,300,3000], CODEX_B=[1,10,50];

// ================= 數值 =================
const hpBase=s=>40*Math.pow(1.16,s-1);
const atkBase=s=>7*Math.pow(1.15,s-1);
const goldBase=s=>4*Math.pow(1.08,s-1);
const isBossStage=s=>s%5===0, BOSSHP=30;
const stageLabel=s=>(Math.floor((s-1)/10)+1)+'-'+((s-1)%10+1);
const regionIdx=s=>Math.floor((s-1)/10)%REGIONS.length;
const growMul=l=>(1+.06*l)*Math.pow(1.4,Math.floor(l/25));
const skMul=l=>1+.3*l;
const healPct=l=>Math.min(.6,.25+.02*l);
const skCost=(i,l)=>Math.floor(150*Math.pow(3,i)*Math.pow(1.212,l));
const relicSum=k=>RELICS.reduce((v,r)=>v+(r[k]?r[k]*(S.relics[r.id]||0):0),0);
const relicPow=k=>1+relicSum(k);
function codexTier(i){ const k=S.codex[MONS[i].id]||0; return CODEX_T.filter(t=>k>=t).length; }
function bcodexTier(i){ const k=S.bcodex[i]||0; return CODEX_B.filter(t=>k>=t).length; }
function codexMul(stat){ let m=1; MONS.forEach((mo,i)=>{ if(mo.stat===stat)m+=.04*codexTier(i); }); if(stat!=='gold')BOSSES.forEach((b,i)=>m+=.03*bcodexTier(i)); return m; }
const wMulFor=id=>{ const w=WBY[id],l=S.weapons[id]||0; return l?RANKMUL[w.r]*(1+.1*(l-1)):0; };
const wType=()=>WBY[S.equip].t;
const WT=()=>WTYPES[wType()];
const melee=()=>wType()<2;
const ranged=()=>!melee();
const wRange=()=>WT().range*(melee()?1+.08*tv('b_reach'):1);
const wDmgMul=()=>Math.pow(1.15,melee()?tv('b_core'):tv('h_core'))*(tv('k_rage')&&typeof P!=='undefined'&&P.hp<P.max*.5?1.6:1);
const wStatBonus=id=>{ const w=WBY[id],l=S.weapons[id]||0; return l?W_STATB[w.r]+Math.floor((l-1)/4):0; };
const wStatKey=()=>W_STAT[wType()];
const sLv=k=>S.upg[k]+(wStatKey()===k?wStatBonus(S.equip):0);
const statVal=k=>10+sLv(k);
const agiLv=()=>Math.min(70,sLv('agi'));
const atkStat=()=>10*growMul(sLv('str'))*(1+.06*S.runes.power)*relicPow('atk')*codexMul('atk')*(wMulFor(S.equip)||1);
const hpStat=()=>150*growMul(sLv('vit'))*Math.pow(1.15,tv('s_vit'))*(1+.06*S.runes.guard)*relicPow('hp')*codexMul('hp');
const goldMul=()=>(1+.04*sLv('luk'))*Math.pow(1.15,tv('s_wealth'))*(tv('k_midas')?2:1)*(1+.05*S.runes.greed)*relicPow('gold')*codexMul('gold');
const critRate=()=>Math.min(80,5+sLv('luk')*.5+tv('h_crit')*2+(tv('k_snipe')?10:0)+relicSum('crit')+(wType()===2?10:0));
const critMul=()=>1.5+sLv('luk')*.05+tv('h_cdmg')*.15+S.runes.ruin*.08+(wType()===1?.3:0);
const spdMul=()=>(1+agiLv()*.02+S.runes.swift*.02)*relicPow('spd')*(1+.05*(melee()?tv('b_fury'):tv('h_rapid')))*(1+.03*Math.max(0,(S.weapons[S.equip]||1)-1)/3);
const moveMul=()=>1+Math.min(50,sLv('agi'))*.004;
const intSkill=()=>1+.05*sLv('int');
const vitDR=()=>Math.min(20,sLv('vit')*.1);
const cdMul=()=>Math.max(.5,(1-tv('a_cd')*.04)*(1-Math.min(20,sLv('int')*.5)/100))*Math.pow(.94,S.relics.sand||0);
const offRate=l=>Math.min(1,.4+l*.1);
const upgCost=(u,l)=>Math.floor(u.base*Math.pow(u.g,l));
const drawCostGold=()=>Math.round(60*goldBase(S.runMax));
const soulGain=()=>S.runMax<15?0:Math.floor(Math.pow((S.runMax-5)/5,2.2));
const dpsEst=()=>{ const w=WT(), c=critRate()/100; return atkStat()*w.mul*wDmgMul()/w.cd*spdMul()*(1+c*(critMul()-1)); };

function withUp(id,k,fn){ S.upg[id]+=k; try{ return fn(); } finally{ S.upg[id]-=k; } }
const aps=()=>spdMul()/WT().cd;
const pct=v=>Math.round(v*100)+'%';
function statLine(id,k){
  const ar=(f,g)=>{ const a=f(), b=withUp(id,k,f); return g(a)+' → '+g(b); };
  if(id==='str')return '攻擊力 '+ar(atkStat,v=>v<1000?v.toFixed(1):fmt(v));
  if(id==='agi')return '攻擊速度 '+ar(aps,v=>v.toFixed(2))+' 次/秒、移動速度 '+ar(()=>((moveMul()-1)*100).toFixed(1),v=>'+'+v+'%');
  if(id==='vit')return '生命 '+ar(hpStat,fmt)+'、減傷 '+ar(vitDR,v=>v.toFixed(1)+'%');
  if(id==='int')return '技能傷害 '+ar(()=>Math.round((intSkill()-1)*100),v=>'+'+v+'%')+'、冷卻 '+ar(cdMul,v=>'-'+Math.round((1-v)*100)+'%');
  return '暴擊率 '+ar(critRate,v=>v.toFixed(1)+'%')+'、暴擊傷害 '+ar(critMul,pct)+'、金幣 '+ar(()=>Math.round(sLv('luk')*4),v=>'+'+v+'%');
}
function detailRows(){
  const ep=elemPts(), els=Object.keys(ELEM).filter(b=>ep[b]).map(b=>ELEM[b].n+' '+Math.round(elemChance(ep[b])*(wType()===4?1.5:1))+'%');
  return [['攻擊力',atkStat()<1000?atkStat().toFixed(1):fmt(atkStat())],['生命',fmt(hpStat())],['每秒傷害（估）',fmt(dpsEst())],['攻擊速度',aps().toFixed(2)+' 次/秒'],['移動速度','+'+((moveMul()-1)*100).toFixed(1)+'%'],
    ['暴擊率',critRate().toFixed(1)+'%'],['暴擊傷害',pct(critMul()*(tv('k_snipe')?1.5:1))],['技能傷害','×'+fx(skillMulAll())],['技能冷卻','-'+Math.round((1-cdMul())*100)+'%'],
    ['減傷',Math.round((1-(1-.06*tv('b_guard'))*(1-vitDR()/100))*100)+'%'],['金幣','×'+fx(goldMul())],['元素觸發',els.length?els.join('、'):'無（成長頁點天賦樹）']];
}
function pgUpg(){
  const seg=['1','10','max'].map(v=>'<button data-buyn="'+v+'" class="'+(String(S.buyN)===v?'on':'')+'">'+(v==='max'?'買到滿':'×'+v)+'</button>').join('');
  const wk=wStatKey(), wb=wStatBonus(S.equip);
  let h='<div class="stat5">'+UPGS.map(u=>'<div style="--sc:'+u.col+'"><small>'+u.n+'</small><b>'+statVal(u.id)+'</b><i>'+(u.id===wk&&wb?'武器 +'+wb:'&nbsp;')+'</i></div>').join('')+'</div>';
  h+='<details class="dt"'+(S.showDetail?' open':'')+'><summary>詳細數值</summary><div class="dgrid">'+detailRows().map(([k,v])=>'<span>'+k+'</span><b>'+esc(v)+'</b>').join('')+'</div></details>';
  h+='<div class="seg" style="margin-top:12px">'+seg+'</div><h4>能力值</h4>';
  UPGS.forEach(u=>{ const lv=S.upg[u.id], mx=u.max&&lv>=u.max; const [n,tot]=buyCount(l=>upgCost(u,l),lv,u.max,S.gold), k=Math.max(1,n);
    h+='<div class="row"><div class="info"><strong>'+u.n+'<span style="color:'+u.col+'">'+statVal(u.id)+(mx?'（已滿）':' → '+(statVal(u.id)+k))+'</span></strong><small>'+(mx?u.ef+'已滿':statLine(u.id,k))+'</small></div>'+(mx?'<button class="buy" disabled>已滿</button>':needBtn('','data-upg="'+u.id+'"','gold',tot,costLabel(k,tot),'gold'))+'</div>'; });
  if(balGold)h+='<p class="note">數值已重新平衡，敵人和金幣成長變慢、升級也變便宜。你手上的 '+fmt(balGold[0])+' 金幣照新比例換成 '+fmt(balGold[1])+'，關卡、等級和武器都保留。</p>';
  if(upgRefund)h+='<p class="note">舊版屬性已改成五項能力值，原本花掉的 '+fmt(upgRefund)+' 金幣已經退回給你。</p>';
  h+='<h4>技能（AUTO 開著時會自己放）</h4>';
  SKILLS.forEach((k,i)=>{ const lv=S.sk[k.id], ok=skillReady(i), c=skCost(i,lv);
    h+='<div class="row"><div class="info"><strong>'+k.n+'<span>'+(ok?'Lv.'+lv:'第 '+stageLabel(k.unlock)+' 關解鎖')+'</span></strong><small>'+k.d(lv)+'・冷卻 '+(k.cd*cdMul()).toFixed(1)+' 秒・按鍵 '+(i+1)+'</small></div>'+(ok?needBtn('','data-sk="'+i+'"','gold',c,fmt(c),'gold'):'<button class="buy" disabled>未解鎖</button>')+'</div>'; });
  return h;
}
