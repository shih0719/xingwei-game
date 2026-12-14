// 星尾夜巡｜技能樹：四條分支、元素、點數花費與重置、天賦樹畫面
// ---- 天賦樹：刃、獵、術、星四條分支 ----
const TREE=[
 {id:'b',n:'刃',col:'#ff9a9a',sub:'近戰',nodes:[
  {id:'b_core',t:0,n:'鋒刃',d:l=>'劍和長槍的傷害 ×'+fx(Math.pow(1.15,l))},
  {id:'b_steal',t:0,max:5,n:'嗜血',d:l=>'劍和長槍普攻吸血 +'+l+'%'},
  {id:'b_guard',t:1,max:5,n:'鐵壁',d:l=>'受到的傷害 -'+(l*6)+'%'},
  {id:'b_reach',t:1,max:5,n:'長臂',d:l=>'劍和長槍攻擊範圍 +'+(l*8)+'%'},
  {id:'b_fury',t:2,max:5,n:'狂刃',d:l=>'劍和長槍攻擊速度 +'+(l*5)+'%'},
  {id:'k_wave',t:3,key:1,n:'劍氣縱橫',d:()=>'劍每一刀都放出劍氣；長槍每兩擊就擲出一次'},
  {id:'k_rage',t:3,key:1,n:'狂戰之血',d:()=>'生命低於一半時傷害 ×1.6，吸血效果加倍'}]},
 {id:'h',n:'獵',col:'#9fe0a8',sub:'遠程',nodes:[
  {id:'h_core',t:0,n:'精準',d:l=>'弓、法杖和飛鏢的傷害 ×'+fx(Math.pow(1.15,l))},
  {id:'h_crit',t:0,max:10,n:'鷹眼',d:l=>'暴擊率 +'+(l*2)+' 點'},
  {id:'h_pierce',t:1,max:3,n:'穿甲',d:l=>'箭多穿透 '+l+' 隻，法球爆炸範圍 +'+(l*15)+'%，飛鏢多彈射 '+l+' 次'},
  {id:'h_cdmg',t:1,max:10,n:'致命',d:l=>'暴擊傷害 +'+(l*15)+'%'},
  {id:'h_rapid',t:2,max:5,n:'疾射',d:l=>'弓、法杖和飛鏢攻擊速度 +'+(l*5)+'%'},
  {id:'k_volley',t:3,key:1,n:'萬箭齊發',d:()=>'弓一次射出五支箭；法杖多發一顆法球；飛鏢每次多丟一枚'},
  {id:'k_snipe',t:3,key:1,n:'一擊必殺',d:()=>'暴擊率 +10 點，暴擊傷害再 ×1.5'}]},
 {id:'a',n:'術',col:'#c4a6ff',sub:'技能',nodes:[
  {id:'a_core',t:0,n:'星術',d:l=>'技能傷害 ×'+fx(Math.pow(1.15,l))},
  {id:'a_cd',t:0,max:10,n:'冥想',d:l=>'技能冷卻 -'+(l*4)+'%'},
  {id:'a_burn',t:1,max:5,n:'狐火',d:l=>'燃燒地面傷害 +'+(l*40)+'%，狐火流星的落點也會燃燒'},
  {id:'a_heal',t:1,max:5,n:'靈泉',d:l=>'星尾治癒回復量 +'+(l*10)+'%'},
  {id:'a_echo',t:2,max:5,n:'回響',d:l=>'放技能時有 '+(l*8)+'% 機率立刻冷卻完畢'},
  {id:'k_charge',t:3,key:1,n:'法力過載',d:()=>'放完技能後的下一次普攻會爆炸，造成 300% 攻擊力的範圍傷害'},
  {id:'k_storm',t:3,key:1,n:'星雨',d:()=>'每 6 秒自動落下一顆流星，造成 200% 技能傷害'}]},
 {id:'s',n:'星',col:'#ffd36b',sub:'輔助',nodes:[
  {id:'s_vit',t:0,n:'生命精華',d:l=>'生命 ×'+fx(Math.pow(1.15,l))},
  {id:'s_wealth',t:0,n:'財富精華',d:l=>'金幣 ×'+fx(Math.pow(1.15,l))},
  {id:'s_pact',t:1,max:6,n:'夜巡契約',d:l=>'離線收益為平常的 '+Math.round(offRate(l)*100)+'%'},
  {id:'s_head',t:1,max:10,n:'起跑',d:l=>'轉生後從第 '+(1+l*5)+' 關附近起跑，並帶一筆金幣'},
  {id:'s_luck',t:2,max:5,n:'幸運',d:l=>'菁英魔物掉符文石機率 +'+(l*10)+'%'},
  {id:'k_midas',t:3,key:1,n:'點金',d:()=>'金幣 ×2'},
  {id:'k_guard',t:3,key:1,n:'守護星',d:()=>'每一關第一次倒下時原地復活，回復一半生命'}]}];
const TIER_REQ=[0,5,12,20];
// ---- 元素：由每條分支投入的點數派生 ----
const ELEM={b:{id:'fire',n:'火焰',col:'#ff7a4a',rgb:'255,122,74'},h:{id:'poison',n:'劇毒',col:'#9fe06a',rgb:'159,224,106'},a:{id:'ice',n:'寒冰',col:'#8fd8ff',rgb:'143,216,255'},s:{id:'bolt',n:'雷電',col:'#ffe45c',rgb:'255,228,92'}};
const elemChance=p=>p>0?Math.min(40,8+p*1.2):0;
function elemDesc(br,p){ const q=Math.max(1,p);
  if(br==='b')return '點燃：3 秒內共造成 '+Math.round((.6+.05*q)*100)+'% 命中傷害';
  if(br==='h')return '中毒：最多疊 5 層，每層每秒 '+Math.round((.1+.01*q)*100)+'% 命中傷害，持續 4 秒';
  if(br==='a')return '冰凍：減速一半 2 秒，期間受到的傷害 +'+Math.min(40,10+q)+'%';
  return '落雷：連鎖 '+Math.min(5,2+Math.floor(q/8))+' 隻，各 '+Math.round((.5+.04*q)*100)+'% 命中傷害'; }
const NODE={}; TREE.forEach(b=>b.nodes.forEach(n=>{n.br=b.id;NODE[n.id]=n;}));
const tv=id=>(S.tree&&S.tree[id])||0;
const brPts=b=>TREE.find(x=>x.id===b).nodes.reduce((a,n)=>a+tv(n.id),0);
const treePts=()=>Object.values(S.tree).reduce((a,b)=>a+b,0);
const treeCostAt=k=>Math.ceil(2*Math.pow(1.12,k));
const treeCost=()=>treeCostAt(treePts());
function treeRefund(){ let r=0; for(let k=0,n=treePts();k<n;k++)r+=treeCostAt(k); return r; }
function canTree(id){ const n=NODE[id]; if(!n)return false; if(n.max&&tv(id)>=n.max)return false; if(n.key&&tv(id))return false; if(brPts(n.br)<TIER_REQ[n.t])return false;
  if(n.key&&TREE.find(b=>b.id===n.br).nodes.some(m=>m.key&&m.id!==id&&tv(m.id)))return false; return true; }
const OLD_TAL={pow:l=>Math.ceil(2*Math.pow(1.32,l)),vit:l=>Math.ceil(2*Math.pow(1.32,l)),wealth:l=>Math.ceil(2*Math.pow(1.35,l)),crit:l=>3+l*2,swift:l=>3+l*2,pact:l=>(l+1)*4,head:l=>(l+1)*8};

function treeHtml(){
  if(trSel===null)trSel=TREE.reduce((b,x)=>brPts(x.id)>brPts(b.id)?x:b,TREE[0]).id;
  const c=treeCost(), pts=treePts();
  let h='<p class="note" style="margin-top:-4px">已投入 '+pts+' 點，下一點要 <b style="color:var(--soul)">'+fmt(c)+'</b> 靈魂。點數越多越貴，專精一兩條分支最划算；重置免費，靈魂全數退回。每條分支的點數也決定攻擊帶的元素：刃是火焰、獵是劇毒、術是寒冰、星是雷電。</p>';
  h+='<div class="stabs">'+TREE.map(b=>'<button data-tbr="'+b.id+'" style="--sc:'+b.col+'" class="'+(trSel===b.id?'on':'')+'"><span style="color:'+b.col+'">'+b.n+'・'+b.sub+'</span><small>'+brPts(b.id)+' 點</small></button>').join('')+'</div>';
  const br=TREE.find(b=>b.id===trSel), bp=brPts(br.id), el=ELEM[br.id];
  h+='<div class="elbox" style="--ec:'+el.col+'"><b>元素：'+el.n+'</b><span>'+(bp?'觸發 '+Math.round(elemChance(bp)*(wType()===4?1.5:1))+'%'+(wType()===4?'（飛鏢加成）':''):'未啟用')+'</span><small>'+(bp?'':'這條分支投入點數，攻擊就會帶'+el.n+'。')+elemDesc(br.id,bp)+'。這條分支點數越多，觸發機率和效果越強。</small></div>';
  for(let t=0;t<4;t++){
    const lock=bp<TIER_REQ[t];
    h+='<div class="tier'+(lock?' lock':'')+'" style="--sc:'+br.col+'"><div class="tierh">'+(t===3?'核心天賦（二選一）':'第 '+(t+1)+' 層')+(t?'<small>'+(lock?'這條分支投入 '+TIER_REQ[t]+' 點後解鎖（目前 '+bp+' 點）':'已解鎖')+'</small>':'')+'</div>';
    br.nodes.filter(n=>n.t===t).forEach(n=>{ const lv=tv(n.id);
      let btn;
      if(lock)btn='<button class="buy soul" disabled>未解鎖</button>';
      else if(n.key&&lv)btn='<button class="buy soul" disabled>已選</button>';
      else if(n.key&&!canTree(n.id))btn='<button class="buy soul" disabled>已選另一個</button>';
      else if(n.max&&lv>=n.max)btn='<button class="buy soul" disabled>已滿</button>';
      else btn=needBtn('soul','data-tree="'+n.id+'"','souls',c,fmt(c),'soul');
      const desc=n.key?n.d():(lv?n.d(lv):'點了以後：'+n.d(1));
      h+='<div class="row'+(n.key&&lv?' picked':'')+'"><div class="info"><strong>'+n.n+(n.key?'':'<span style="color:var(--soul)">Lv.'+lv+(n.max?' / '+n.max:'')+'</span>')+'</strong><small>'+desc+'</small></div>'+btn+'</div>'; });
    h+='</div>';
  }
  if(talRefund)h+='<p class="note">舊版天賦已改成天賦樹，原本花掉的 '+fmt(talRefund)+' 靈魂已經退回給你。</p>';
  h+='<div class="btnrow"><button data-respec="1" '+(pts?'':'disabled')+'>'+(respecArm?'再按一次，確認重置':'重置天賦樹（靈魂全數退回）')+'</button></div>';
  return h;
}
